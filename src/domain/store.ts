/**
 * Minimal external store: a value plus a listener set, suitable for
 * `useSyncExternalStore`. Framework-agnostic; callers own their domain logic.
 */
export interface Store<T> {
  getState(): T
  setState(next: T): void
  subscribe(listener: () => void): () => void
}

export function createStore<T>(initial: T): Store<T> {
  let state = initial
  const listeners = new Set<() => void>()
  return {
    getState: () => state,
    setState(next) {
      state = next
      for (const listener of listeners) {
        listener()
      }
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
}
