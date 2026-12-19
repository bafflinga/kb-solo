import { lessonsDb } from '../../storage/lessonsDb'
import { memoizeAsync } from '../memoizeAsync'
import { createStore } from '../store'
import type { ContentLanguage } from '../types'
import { isRecord } from './contentValidation'
import { isLanguage, parseLanguageContent } from './contentParsing'
import { allLessons, getLessonMeta, isKnownLessonId } from './registry'
import type {
  LanguageContent,
  LessonContent,
  LessonContentMap,
} from './types'

const MANIFEST_FORMAT_VERSION = 1
const BASE_URL = import.meta.env.BASE_URL ?? '/'

export interface ContentManifest {
  formatVersion: number
  files: { language: ContentLanguage; file: string; hash: string }[]
}

export interface ContentStatus {
  cached: number
  total: number
}

async function fetchJson(url: string): Promise<unknown> {
  if (typeof fetch === 'undefined') {
    throw new Error('fetch is unavailable')
  }
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Failed to load ${url} (${response.status})`)
  }
  return response.json()
}

export const loadManifest = memoizeAsync<void, ContentManifest>(async () => {
  const value = await fetchJson(`${BASE_URL}lessons/manifest.json`)
  if (
    !isRecord(value) ||
    value.formatVersion !== MANIFEST_FORMAT_VERSION ||
    !Array.isArray(value.files)
  ) {
    throw new Error('Invalid lesson manifest')
  }
  const files = value.files.map((entry) => {
    if (
      !isRecord(entry) ||
      !isLanguage(entry.language) ||
      typeof entry.file !== 'string' ||
      typeof entry.hash !== 'string'
    ) {
      throw new Error('Invalid lesson manifest entry')
    }
    return {
      language: entry.language,
      file: entry.file,
      hash: entry.hash,
    }
  })
  return { formatVersion: MANIFEST_FORMAT_VERSION, files }
})

export const loadLanguage = memoizeAsync<ContentLanguage, LanguageContent>(
  async (language) => {
    const manifest = await loadManifest()
    const entry = manifest.files.find((item) => item.language === language)
    if (!entry) {
      throw new Error(`Missing lesson file for ${language}`)
    }
    const stored = await lessonsDb.getLanguage(language)
    if (stored?.hash === entry.hash) {
      try {
        return parseLanguageContent(stored.document, language)
      } catch (error) {
        void error
      }
    }
    const document = parseLanguageContent(
      await fetchJson(`${BASE_URL}lessons/${entry.file}`),
      language,
    )
    await lessonsDb.putLanguage({
      language,
      document,
      hash: entry.hash,
      updatedAt: Date.now(),
    })
    void refreshStatus()
    return document
  },
)

export async function loadLessonContentMap(
  language: ContentLanguage,
): Promise<LessonContentMap> {
  const document = await loadLanguage(language)
  const overrides = await lessonsDb.allOverrides()
  const map: Record<string, LessonContent> = { ...document.lessons }
  for (const override of overrides) {
    if (getLessonMeta(override.id)?.language === language) {
      map[override.id] = override.document
    }
  }
  return map
}

const loadContentCached = memoizeAsync<string, LessonContent>(async (id) => {
  const meta = getLessonMeta(id)
  if (!meta) {
    throw new Error(`Unknown lesson: ${id}`)
  }
  const override = await lessonsDb.getOverride(id)
  if (override) {
    return override.document
  }
  const language = await loadLanguage(meta.language)
  const document = language.lessons[id]
  if (!document) {
    throw new Error(`Missing content for ${id}`)
  }
  return document
})

export function loadContent(id: string): Promise<LessonContent> {
  const meta = getLessonMeta(id)
  if (!meta || !meta.kind) {
    return Promise.reject(new Error(`Unknown lesson: ${id}`))
  }
  return loadContentCached(id)
}

/** Drops the cached content for a lesson so the next load re-reads storage. */
export function clearContentCache(id: string): void {
  loadContentCached.clear(id)
}

const statusStore = createStore<ContentStatus>({ cached: 0, total: 0 })

export function subscribeContent(listener: () => void): () => void {
  return statusStore.subscribe(listener)
}

export function getContentStatus(): ContentStatus {
  return statusStore.getState()
}

export async function refreshStatus(): Promise<void> {
  const [languages, overrides] = await Promise.all([
    lessonsDb.allLanguages().catch(() => []),
    lessonsDb.allOverrides().catch(() => []),
  ])
  const ids = new Set<string>()
  for (const language of languages) {
    for (const id of Object.keys(language.document.lessons)) {
      if (isKnownLessonId(id)) {
        ids.add(id)
      }
    }
  }
  for (const override of overrides) {
    if (isKnownLessonId(override.id)) {
      ids.add(override.id)
    }
  }
  const next = { cached: ids.size, total: allLessons().length }
  const current = statusStore.getState()
  if (next.cached !== current.cached || next.total !== current.total) {
    statusStore.setState(next)
  }
}
