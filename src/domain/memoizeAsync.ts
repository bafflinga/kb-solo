/**
 * Memoizes an async loader by key: concurrent and repeat calls share the
 * in-flight promise. A rejected promise is evicted so the next call retries.
 * `clear(key)` drops a cached entry so the next call reloads it.
 */
export interface MemoizedAsync<K, V> {
  (key: K): Promise<V>
  clear(key: K): void
}

export function memoizeAsync<K, V>(
  load: (key: K) => Promise<V>,
): MemoizedAsync<K, V> {
  const pending = new Map<K, Promise<V>>()
  const memoized = (key: K): Promise<V> => {
    const existing = pending.get(key)
    if (existing) {
      return existing
    }
    const task = load(key)
    pending.set(key, task)
    void task.catch(() => {
      if (pending.get(key) === task) {
        pending.delete(key)
      }
    })
    return task
  }
  memoized.clear = (key: K): void => {
    pending.delete(key)
  }
  return memoized
}
