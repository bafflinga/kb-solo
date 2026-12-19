import { useEffect, useState } from 'react'

/**
 * Tracks which route key the settings drawer is open for. The drawer closes
 * automatically when the route changes, and on Escape.
 */
export function useSettingsDrawer(currentKey: string) {
  const [settingsKey, setSettingsKey] = useState<string | null>(null)
  const open = settingsKey === currentKey

  function close(): void {
    setSettingsKey(null)
  }

  function toggle(): void {
    setSettingsKey((key) => (key === currentKey ? null : currentKey))
  }

  useEffect(() => {
    if (!open) {
      return
    }
    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === 'Escape') {
        setSettingsKey(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  return { open, close, toggle }
}
