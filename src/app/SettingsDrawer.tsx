import { Suspense, lazy } from 'react'
import type { AppSettings, ClearScope } from './settings'
import type { I18nValue } from '../i18n'

const SettingsPanel = lazy(() =>
  import('../screens/SettingsPanel/SettingsPanel').then((module) => ({
    default: module.SettingsPanel,
  })),
)

export interface SettingsDrawerProps {
  open: boolean
  onClose(): void
  settings: AppSettings
  onPatch(patch: Partial<AppSettings>): void
  onClearProgress(scope: ClearScope): void
  i18n: I18nValue
  lessonsEnabled: boolean
  lessonsInverted: boolean
  onSetLessonsEnabled(enabled: boolean): void
  onSetLessonsInverted(inverted: boolean): void
}

export function SettingsDrawer({
  open,
  onClose,
  settings,
  onPatch,
  onClearProgress,
  i18n,
  lessonsEnabled,
  lessonsInverted,
  onSetLessonsEnabled,
  onSetLessonsInverted,
}: SettingsDrawerProps) {
  const { t } = i18n
  return (
    <>
      <div
        className="settings-backdrop invisible fixed inset-0 z-30 bg-[rgba(8,10,14,0.55)] opacity-0 transition-[opacity_220ms_ease,visibility_0s_linear_220ms] data-[open=true]:visible data-[open=true]:opacity-100 data-[open=true]:transition-[opacity_220ms_ease]"
        data-open={open ? 'true' : 'false'}
        aria-hidden="true"
        onClick={onClose}
      />
      <aside
        id="settings-drawer"
        className="settings-drawer invisible fixed inset-y-0 right-0 z-[31] w-[min(72rem,100vw)] translate-x-full overflow-y-auto border-l border-soft bg-panel p-6 shadow-[-16px_0_40px_rgba(0,0,0,0.45)] transition-[transform_220ms_ease,visibility_0s_linear_220ms] data-[open=true]:visible data-[open=true]:translate-x-0 data-[open=true]:transition-[transform_220ms_ease]"
        data-open={open ? 'true' : 'false'}
        aria-label={t('settings')}
      >
        <button
          type="button"
          className="settings-close absolute right-3 top-3 grid h-8 w-8 cursor-pointer place-items-center rounded-full border border-line bg-input text-[1.1rem] leading-none text-fg hover:border-accent"
          aria-label={t('close')}
          onClick={onClose}
        >
          ×
        </button>
        {open && (
          <Suspense
            fallback={
              <section className="panel grid gap-4">
                <h2 className="m-0 text-[1.1rem]">{t('settings')}</h2>
                <p>{t('loadingContent')}</p>
              </section>
            }
          >
            <SettingsPanel
              settings={settings}
              onPatch={onPatch}
              onClearProgress={onClearProgress}
              i18n={i18n}
              lessonsEnabled={lessonsEnabled}
              lessonsInverted={lessonsInverted}
              onSetLessonsEnabled={onSetLessonsEnabled}
              onSetLessonsInverted={onSetLessonsInverted}
            />
          </Suspense>
        )}
      </aside>
    </>
  )
}
