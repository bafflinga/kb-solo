import { useI18n } from '../../i18n'

export interface PwaUpdatePromptViewProps {
  needRefresh: boolean
  offlineReady: boolean
  onReload(): void
  onDismissUpdate(): void
  onDismissOffline(): void
}

const toastBase =
  'pwa-toast fixed bottom-4 right-4 z-40 flex max-w-[min(28rem,calc(100vw-2rem))] flex-wrap items-center justify-between gap-[10px] rounded-[10px] px-[14px] py-[10px] text-[0.9rem] shadow-[0_12px_32px_rgba(0,0,0,0.45)] max-[480px]:inset-x-3 max-[480px]:bottom-3 max-[480px]:max-w-none'
const toastActions = 'pwa-toast-actions flex gap-2'
const toastButton =
  'cursor-pointer rounded-full border border-current bg-transparent px-[10px] py-[2px] text-inherit'

export default function PwaUpdatePromptView({
  needRefresh,
  offlineReady,
  onReload,
  onDismissUpdate,
  onDismissOffline,
}: PwaUpdatePromptViewProps) {
  const { t } = useI18n()

  if (needRefresh) {
    return (
      <div
        className={`${toastBase} pwa-toast-update border border-[#7a5a2b] bg-[rgba(245,160,76,0.12)] text-warn-fg`}
        role="alert"
      >
        <span>{t('newVersionAvailable')}</span>
        <div className={toastActions}>
          <button
            type="button"
            className={toastButton}
            onClick={(event) => {
              event.currentTarget.blur()
              onReload()
            }}
          >
            {t('reload')}
          </button>
          <button
            type="button"
            className={toastButton}
            onClick={(event) => {
              event.currentTarget.blur()
              onDismissUpdate()
            }}
          >
            {t('close')}
          </button>
        </div>
      </div>
    )
  }

  if (offlineReady) {
    return (
      <div
        className={`${toastBase} pwa-toast-offline border border-soft bg-panel text-fg`}
        role="status"
        aria-live="polite"
      >
        <span>{t('offlineReady')}</span>
        <div className={toastActions}>
          <button
            type="button"
            className={toastButton}
            onClick={(event) => {
              event.currentTarget.blur()
              onDismissOffline()
            }}
          >
            {t('dismiss')}
          </button>
        </div>
      </div>
    )
  }

  return null
}
