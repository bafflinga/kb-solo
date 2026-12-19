import type { AppSettings, ClearScope } from '../../app/settings'
import type { I18nValue } from '../../i18n'
import { APP_VERSION } from '../../version'
import { GeneralSettings } from './GeneralSettings'
import { GenerationSettings } from './GenerationSettings'
import { TypingSettings } from './TypingSettings'

interface SettingsPanelProps {
  settings: AppSettings
  onPatch(patch: Partial<AppSettings>): void
  onClearProgress(scope: ClearScope): void
  i18n: I18nValue
  lessonsEnabled: boolean
  lessonsInverted: boolean
  onSetLessonsEnabled(enabled: boolean): void
  onSetLessonsInverted(inverted: boolean): void
}

export function SettingsPanel({
  settings,
  onPatch,
  onClearProgress,
  i18n,
  lessonsEnabled,
  lessonsInverted,
  onSetLessonsEnabled,
  onSetLessonsInverted,
}: SettingsPanelProps) {
  const { t } = i18n
  return (
    <section
      className="panel settings-panel grid gap-[1.25rem]"
      aria-label={t('settings')}
    >
      <h2 className="m-0 text-[1.1rem]">{t('settings')}</h2>
      <div className="settings-grid grid grid-cols-3 items-start gap-x-8 gap-y-6 max-[1100px]:grid-cols-2 max-[760px]:grid-cols-1">
        <TypingSettings settings={settings} onPatch={onPatch} i18n={i18n} />
        <GenerationSettings settings={settings} onPatch={onPatch} i18n={i18n} />
        <GeneralSettings
          settings={settings}
          onPatch={onPatch}
          onClearProgress={onClearProgress}
          i18n={i18n}
          lessonsEnabled={lessonsEnabled}
          lessonsInverted={lessonsInverted}
          onSetLessonsEnabled={onSetLessonsEnabled}
          onSetLessonsInverted={onSetLessonsInverted}
        />
        <div className="settings-footer col-span-full border-t border-soft pt-4 [&_p]:m-0">
          <p className="muted text-[0.875rem] text-muted">
            {t('version')} {APP_VERSION}
          </p>
        </div>
      </div>
    </section>
  )
}
