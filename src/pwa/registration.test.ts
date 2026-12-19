import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { RegisterSWOptions } from 'virtual:pwa-register'
import {
  dismissNeedRefresh,
  dismissOfflineReady,
  getPwaStatus,
  reloadForUpdate,
  registerServiceWorker,
  subscribePwa,
} from './registration'

const { registerSW } = vi.hoisted(() => ({ registerSW: vi.fn() }))

vi.mock('virtual:pwa-register', () => ({ registerSW }))

describe('pwa registration', () => {
  let options: RegisterSWOptions
  let update: () => Promise<void>

  beforeEach(() => {
    dismissOfflineReady()
    dismissNeedRefresh()
    registerSW.mockReset()
    update = vi.fn().mockResolvedValue(undefined)
    options = {}
    registerSW.mockImplementation((next: RegisterSWOptions) => {
      options = next
      return update
    })
  })

  it('registers eagerly with lifecycle callbacks', () => {
    registerServiceWorker()

    expect(registerSW).toHaveBeenCalledOnce()
    expect(options).toMatchObject({ immediate: true })
    expect(options.onOfflineReady).toBeTypeOf('function')
    expect(options.onNeedRefresh).toBeTypeOf('function')
    expect(options.onRegisterError).toBeTypeOf('function')
  })

  it('publishes offline-ready and notifies subscribers', () => {
    const listener = vi.fn()
    const unsubscribe = subscribePwa(listener)
    registerServiceWorker()

    options.onOfflineReady?.()

    expect(getPwaStatus()).toEqual({
      offlineReady: true,
      needRefresh: false,
    })
    expect(listener).toHaveBeenCalledOnce()

    unsubscribe()
  })

  it('runs the update callback and clears need-refresh on reload', () => {
    registerServiceWorker()
    options.onNeedRefresh?.()
    expect(getPwaStatus().needRefresh).toBe(true)

    reloadForUpdate()

    expect(update).toHaveBeenCalledOnce()
    expect(getPwaStatus().needRefresh).toBe(false)
  })

  it('dismisses both notifications', () => {
    registerServiceWorker()
    options.onOfflineReady?.()
    options.onNeedRefresh?.()

    dismissOfflineReady()
    expect(getPwaStatus().offlineReady).toBe(false)
    expect(getPwaStatus().needRefresh).toBe(true)

    dismissNeedRefresh()
    expect(getPwaStatus().needRefresh).toBe(false)
  })
})
