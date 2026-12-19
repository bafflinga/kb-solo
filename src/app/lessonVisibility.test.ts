import { describe, expect, it, vi } from 'vitest'
import { createSafeStorage } from '../storage/safeStorage'
import { createLessonVisibilityStore, lessonsFor } from './lessonVisibility'

function storeWith(raw?: string) {
  const values = new Map<string, string>()
  if (raw !== undefined) {
    values.set('kb-solo.lessonVisibility', raw)
  }
  const storage = createSafeStorage({
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => {
      values.set(key, value)
    },
    removeItem: (key) => {
      values.delete(key)
    },
  })
  return { store: createLessonVisibilityStore(storage), values }
}

describe('lessonVisibilityStore', () => {
  it('starts disabled with nothing hidden', () => {
    const { store } = storeWith()
    expect(store.getState()).toMatchObject({ enabled: false, inverted: false })
    expect(store.getState().hidden.size).toBe(0)
    expect(store.isHidden('en-home-left')).toBe(false)
  })

  it('hides and unhides a known lesson and persists it', () => {
    const { store, values } = storeWith()
    store.setHidden('en-home-left', true)
    expect(store.isHidden('en-home-left')).toBe(true)
    expect(
      JSON.parse(values.get('kb-solo.lessonVisibility') ?? '{}').hidden,
    ).toEqual(['en-home-left'])

    store.setHidden('en-home-left', false)
    expect(store.isHidden('en-home-left')).toBe(false)
    expect(
      JSON.parse(values.get('kb-solo.lessonVisibility') ?? '{}').hidden,
    ).toEqual([])
  })

  it('ignores unknown lesson ids', () => {
    const { store } = storeWith()
    store.setHidden('not-a-lesson', true)
    expect(store.getState().hidden.size).toBe(0)
  })

  it('drops unknown ids and invalid values when loading', () => {
    const { store } = storeWith(
      JSON.stringify({
        enabled: true,
        hidden: ['en-home-left', 'not-a-lesson', 42, null],
      }),
    )
    expect([...store.getState().hidden]).toEqual(['en-home-left'])
  })

  it('falls back to disabled for malformed stored data', () => {
    expect(storeWith('not json').store.getState().enabled).toBe(false)
    expect(storeWith(JSON.stringify({ a: 1 })).store.getState().enabled).toBe(
      false,
    )
  })

  it('shows every lesson while disabled, ignoring hidden state', () => {
    const { store } = storeWith()
    store.setHidden('en-home-left', true)
    const all = store.lessons('en')
    expect(all.some((meta) => meta.id === 'en-home-left')).toBe(true)
  })

  it('excludes hidden lessons when enabled', () => {
    const { store } = storeWith()
    store.setEnabled(true)
    store.setHidden('en-home-left', true)
    const visible = store.lessons('en')
    expect(visible.some((meta) => meta.id === 'en-home-left')).toBe(false)
    expect(visible.length).toBeGreaterThan(0)
    expect(visible.every((meta) => meta.language === 'en')).toBe(true)
  })

  it('shows only hidden lessons when inverted', () => {
    const { store } = storeWith()
    store.setEnabled(true)
    store.setInverted(true)
    store.setHidden('en-home-left', true)
    expect(store.lessons('en').map((meta) => meta.id)).toEqual([
      'en-home-left',
    ])
  })

  it('ignores inversion while disabled', () => {
    const { store } = storeWith()
    store.setInverted(true)
    store.setHidden('en-home-left', true)
    const all = store.lessons('en')
    expect(all.some((meta) => meta.id === 'en-home-left')).toBe(true)
    expect(all.length).toBeGreaterThan(1)
  })

  it('derives the same list from a plain state object', () => {
    const state = {
      enabled: true,
      inverted: false,
      hidden: new Set(['en-home-left']),
    }
    const list = lessonsFor(state, 'en')
    expect(list.some((meta) => meta.id === 'en-home-left')).toBe(false)
    expect(list.every((meta) => meta.language === 'en')).toBe(true)
  })

  it('notifies subscribers only when state changes', () => {
    const { store } = storeWith()
    const listener = vi.fn()
    const unsubscribe = store.subscribe(listener)

    store.setEnabled(true)
    expect(listener).toHaveBeenCalledTimes(1)

    store.setEnabled(true)
    expect(listener).toHaveBeenCalledTimes(1)

    store.setHidden('en-home-left', true)
    expect(listener).toHaveBeenCalledTimes(2)

    store.setInverted(true)
    expect(listener).toHaveBeenCalledTimes(3)

    unsubscribe()
    store.setHidden('en-home-right', true)
    expect(listener).toHaveBeenCalledTimes(3)
  })
})
