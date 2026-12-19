import { useEffect, useState } from 'react'
import type { AppSettings, ClearScope } from '../../app/settings'
import type { I18nValue } from '../../i18n'
import { estimateQuota } from '../../storage/persistence'
import type { QuotaInfo } from '../../storage/persistence'
import { CheckboxField } from '../../components/CheckboxField'
import { Field } from '../../components/Field'

export interface GeneralSettingsProps {
  settings: AppSettings
  onPatch(patch: Partial<AppSettings>): void
  onClearProgress(scope: ClearScope): void
  i18n: I18nValue
  lessonsEnabled: boolean
  lessonsInverted: boolean
  onSetLessonsEnabled(enabled: boolean): void
  onSetLessonsInverted(inverted: boolean): void
}

function formatBytes(value: number, format: (value: number) => string): string {
  if (value < 1024) {
    return `${format(value)} B`
  }
  if (value < 1024 * 1024) {
    return `${format(value / 1024)} KB`
  }
  return `${format(value / (1024 * 1024))} MB`
}

export function GeneralSettings({
  settings,
  onPatch,
  onClearProgress,
  i18n,
  lessonsEnabled,
  lessonsInverted,
  onSetLessonsEnabled,
  onSetLessonsInverted,
}: GeneralSettingsProps) {
  const { t, n } = i18n
  const [quota, setQuota] = useState<QuotaInfo>()
  const [clearScope, setClearScope] = useState<ClearScope>('all')

  useEffect(() => {
    let active = true
    void estimateQuota().then((info) => {
      if (active) {
        setQuota(info)
      }
    })
    return () => {
      active = false
    }
  }, [])

  function clearProgress(): void {
    if (window.confirm(t('clearProgressConfirm'))) {
      onClearProgress(clearScope)
    }
  }

  return (
    <div className="settings-column grid min-w-0 content-start gap-4">
      <h3 className="m-0 text-base">{t('settingsGeneral')}</h3>
      <CheckboxField
        label={t('sound')}
        checked={settings.sound}
        onChange={(event) => onPatch({ sound: event.target.checked })}
      />
      <CheckboxField
        label={t('showFeedback')}
        checked={settings.showFeedback}
        onChange={(event) => onPatch({ showFeedback: event.target.checked })}
      />
      <CheckboxField
        label={t('strictShift')}
        checked={settings.strictShift}
        onChange={(event) => onPatch({ strictShift: event.target.checked })}
      />
      <CheckboxField
        label={t('showContentEditor')}
        checked={settings.showContentEditor}
        onChange={(event) =>
          onPatch({ showContentEditor: event.target.checked })
        }
      />
      {settings.showContentEditor && (
        <p className="muted text-[0.875rem] text-muted">{t('showContentEditorHint')}</p>
      )}
      <CheckboxField
        label={t('unlockAllLessons')}
        checked={settings.unlockAllLessons}
        onChange={(event) =>
          onPatch({ unlockAllLessons: event.target.checked })
        }
      />
      {settings.unlockAllLessons && (
        <p className="muted text-[0.875rem] text-muted">{t('unlockAllLessonsHint')}</p>
      )}
      {settings.showContentEditor && (
        <div className="padded pl-4">
          <CheckboxField
            label={t('allowHidingLessons')}
            checked={lessonsEnabled}
            onChange={(event) => onSetLessonsEnabled(event.target.checked)}
          />
          {lessonsEnabled && (
            <p className="muted text-[0.875rem] text-muted">{t('allowHidingLessonsHint')}</p>
          )}
          {lessonsEnabled && (
            <div className="padded pl-4">
              <CheckboxField
                label={t('showOnlyHiddenLessons')}
                checked={lessonsInverted}
                onChange={(event) =>
                  onSetLessonsInverted(event.target.checked)
                }
              />
              {lessonsInverted && (
                <p className="muted text-[0.875rem] text-muted">{t('showOnlyHiddenLessonsHint')}</p>
              )}
            </div>
          )}
        </div>
      )}
      <h4 className="settings-subhead m-0 mt-2 text-[0.9rem] text-muted">
        {t('settingsData')}
      </h4>
      {quota && (
        <p className="muted text-[0.875rem] text-muted">
          {t('quota', {
            used: formatBytes(quota.usage, n),
            total: formatBytes(quota.quota, n),
          })}
        </p>
      )}
      <Field label={t('clearScope')}>
        <select
          className="select-control"
          value={clearScope}
          onChange={(event) => setClearScope(event.target.value as ClearScope)}
        >
          <option value="all">{t('clearScope.all')}</option>
          <option value={settings.paceLevel}>{t('clearScope.current')}</option>
        </select>
      </Field>
      <button
        type="button"
        className="danger cursor-pointer justify-self-start rounded-[4px] border border-danger-line bg-transparent px-[0.7rem] py-[0.4rem] text-danger"
        onClick={clearProgress}
      >
        {t('clearProgress')}
      </button>
    </div>
  )
}
