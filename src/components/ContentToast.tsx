import { useEffect } from 'react'

export interface ToastMessage {
  id: number
  text: string
}

export interface ContentToastProps {
  message: ToastMessage | null
  onDismiss(): void
}

export function ContentToast({ message, onDismiss }: ContentToastProps) {
  useEffect(() => {
    if (!message) {
      return
    }
    const timer = window.setTimeout(onDismiss, 3000)
    return () => window.clearTimeout(timer)
  }, [message, onDismiss])

  if (!message) {
    return null
  }
  return (
    <div
      className="content-toast fixed left-1/2 top-4 z-[41] max-w-[min(28rem,calc(100vw-2rem))] -translate-x-1/2 rounded-full border border-soft bg-panel px-[14px] py-[10px] text-center text-[0.9rem] text-fg shadow-[0_12px_32px_rgba(0,0,0,0.45)]"
      role="status"
      aria-live="polite"
    >
      {message.text}
    </div>
  )
}
