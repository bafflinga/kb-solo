import { registerSW } from 'virtual:pwa-register'
import { createStore } from '../domain/store'

export interface PwaStatus {
  offlineReady: boolean
  needRefresh: boolean
}

const store = createStore<PwaStatus>({
  offlineReady: false,
  needRefresh: false,
})
let updateServiceWorker: ReturnType<typeof registerSW> | null = null

export function subscribePwa(listener: () => void): () => void {
  return store.subscribe(listener)
}

export function getPwaStatus(): PwaStatus {
  return store.getState()
}

export function dismissOfflineReady(): void {
  store.setState({ ...store.getState(), offlineReady: false })
}

export function dismissNeedRefresh(): void {
  store.setState({ ...store.getState(), needRefresh: false })
}

export function reloadForUpdate(): void {
  store.setState({ ...store.getState(), needRefresh: false })
  void updateServiceWorker?.()
}

export function registerServiceWorker(): void {
  updateServiceWorker = registerSW({
    immediate: true,
    onNeedRefresh() {
      store.setState({ ...store.getState(), needRefresh: true })
    },
    onOfflineReady() {
      store.setState({ ...store.getState(), offlineReady: true })
    },
    onRegisterError(error) {
      console.error(error)
    },
  })
}
