import { registerSW } from 'virtual:pwa-register'

export interface PwaStatus {
  offlineReady: boolean
  needRefresh: boolean
}

let status: PwaStatus = { offlineReady: false, needRefresh: false }
let updateServiceWorker: ReturnType<typeof registerSW> | null = null
const listeners = new Set<() => void>()

function emit(): void {
  for (const listener of listeners) {
    listener()
  }
}

export function subscribePwa(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function getPwaStatus(): PwaStatus {
  return status
}

export function dismissOfflineReady(): void {
  status = { ...status, offlineReady: false }
  emit()
}

export function dismissNeedRefresh(): void {
  status = { ...status, needRefresh: false }
  emit()
}

export function reloadForUpdate(): void {
  status = { ...status, needRefresh: false }
  emit()
  void updateServiceWorker?.()
}

export function registerServiceWorker(): void {
  updateServiceWorker = registerSW({
    immediate: true,
    onNeedRefresh() {
      status = { ...status, needRefresh: true }
      emit()
    },
    onOfflineReady() {
      status = { ...status, offlineReady: true }
      emit()
    },
    onRegisterError(error) {
      console.error(error)
    },
  })
}
