import { allLessons, isKnownLessonId } from '../domain/lessons/registry'
import type { LessonMeta } from '../domain/lessons/types'
import type { ContentLanguage } from '../domain/types'
import { safeStorage } from '../storage/safeStorage'
import type { SafeStorage } from '../storage/safeStorage'

const VISIBILITY_KEY = 'kb-solo.lessonVisibility'

export interface LessonVisibilityState {
  /** Whether hiding is available at all. When off, hidden state is ignored. */
  enabled: boolean
  /** When on (and enabled), only hidden lessons are shown. */
  inverted: boolean
  /** The raw hidden lesson ids. */
  hidden: ReadonlySet<string>
}

export interface LessonVisibilityStore {
  getState(): LessonVisibilityState
  /** The effective lesson list, with hiding and inversion applied. */
  lessons(language?: ContentLanguage): LessonMeta[]
  /** Raw hidden state, for the content-editor checkboxes. */
  isHidden(id: string): boolean
  setHidden(id: string, hidden: boolean): void
  setEnabled(enabled: boolean): void
  setInverted(inverted: boolean): void
  subscribe(listener: () => void): () => void
}

interface StoredVisibility {
  enabled: boolean
  inverted: boolean
  hidden: string[]
}

function parse(raw: string | undefined): LessonVisibilityState {
  const fallback: LessonVisibilityState = {
    enabled: false,
    inverted: false,
    hidden: new Set(),
  }
  if (raw === undefined) {
    return fallback
  }
  try {
    const parsed = JSON.parse(raw) as Partial<StoredVisibility>
    const hidden = Array.isArray(parsed.hidden)
      ? parsed.hidden.filter(
          (id): id is string => typeof id === 'string' && isKnownLessonId(id),
        )
      : []
    return {
      enabled: parsed.enabled === true,
      inverted: parsed.inverted === true,
      hidden: new Set(hidden),
    }
  } catch {
    return fallback
  }
}

function serialize(state: LessonVisibilityState): string {
  return JSON.stringify({
    enabled: state.enabled,
    inverted: state.inverted,
    hidden: [...state.hidden],
  })
}

/**
 * Pure derivation of the effective lesson list from a visibility state.
 * Exposed so consumers can memoize on the state they already subscribe to.
 */
export function lessonsFor(
  state: LessonVisibilityState,
  language?: ContentLanguage,
): LessonMeta[] {
  return allLessons().filter((meta) => {
    if (language !== undefined && meta.language !== language) {
      return false
    }
    if (!state.enabled) {
      return true
    }
    const isHidden = state.hidden.has(meta.id)
    return state.inverted ? isHidden : !isHidden
  })
}

export function createLessonVisibilityStore(
  storage: SafeStorage,
): LessonVisibilityStore {
  let raw = storage.get(VISIBILITY_KEY)
  let state = parse(raw)
  const listeners = new Set<() => void>()

  function emit(): void {
    for (const listener of listeners) {
      listener()
    }
  }

  function getState(): LessonVisibilityState {
    const current = storage.get(VISIBILITY_KEY)
    if (current !== raw) {
      raw = current
      state = parse(current)
    }
    return state
  }

  function commit(next: LessonVisibilityState): void {
    state = next
    raw = serialize(next)
    storage.set(VISIBILITY_KEY, raw)
    emit()
  }

  function lessons(language?: ContentLanguage): LessonMeta[] {
    return lessonsFor(getState(), language)
  }

  function isHidden(id: string): boolean {
    return getState().hidden.has(id)
  }

  function setHidden(id: string, value: boolean): void {
    if (!isKnownLessonId(id)) {
      return
    }
    const current = getState()
    if (current.hidden.has(id) === value) {
      return
    }
    const hidden = new Set(current.hidden)
    if (value) {
      hidden.add(id)
    } else {
      hidden.delete(id)
    }
    commit({ ...current, hidden })
  }

  function setEnabled(enabled: boolean): void {
    const current = getState()
    if (current.enabled === enabled) {
      return
    }
    commit({ ...current, enabled })
  }

  function setInverted(inverted: boolean): void {
    const current = getState()
    if (current.inverted === inverted) {
      return
    }
    commit({ ...current, inverted })
  }

  function subscribe(listener: () => void): () => void {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  }

  return {
    getState,
    lessons,
    isHidden,
    setHidden,
    setEnabled,
    setInverted,
    subscribe,
  }
}

export const lessonVisibilityStore = createLessonVisibilityStore(safeStorage)

export const getLessonVisibilityState = lessonVisibilityStore.getState
export const subscribeLessonVisibility = lessonVisibilityStore.subscribe
export const setLessonHidden = lessonVisibilityStore.setHidden
export const setLessonsEnabled = lessonVisibilityStore.setEnabled
export const setLessonsInverted = lessonVisibilityStore.setInverted
