import { useEffect, useState } from 'react'
import { type AppSettings } from '../../app/settings'
import {
  DEFAULT_SHORTCUTS,
  formatShortcut,
  isModifierCode,
  isReservedShortcut,
  needsModifier,
} from '../../app/shortcuts'
import type { Shortcut, ShortcutSettings } from '../../app/shortcuts'
import { PACE_LEVELS } from '../../domain/pacing'
import { hasMessage } from '../../i18n'
import type { I18nValue, MessageKey } from '../../i18n'
import { Field } from '../../components/Field'
import { LayoutSwitcher } from '../../components/LayoutSwitcher'

export interface SettingsColumnProps {
  settings: AppSettings
  onPatch(patch: Partial<AppSettings>): void
  i18n: I18nValue
}

interface ShortcutFieldProps {
  label: string
  value: Shortcut
  recording: boolean
  disabled: boolean
  error?: string
  keyLabel(code: string): string | undefined
  i18n: I18nValue
  onRecord(): void
  onCancel(): void
  onReset(): void
}

function ShortcutField({
  label,
  value,
  recording,
  disabled,
  error,
  keyLabel,
  i18n,
  onRecord,
  onCancel,
  onReset,
}: ShortcutFieldProps) {
  const { t } = i18n
  return (
    <div className="field shortcut-field gap-[0.4rem]">
      <span>{label}</span>
      <div className="field-row flex items-center gap-[0.55rem]">
        <kbd
          className="shortcut-keys inline-block min-w-[6.5rem] rounded-[4px] border border-line bg-input px-[0.55rem] py-[0.35rem] text-center font-mono text-[0.875rem] data-[recording=true]:border-accent data-[recording=true]:text-accent"
          data-recording={recording ? 'true' : 'false'}
        >
          {recording ? t('shortcutListening') : formatShortcut(value, keyLabel)}
        </kbd>
        <button
          type="button"
          disabled={disabled && !recording}
          onClick={(event) => {
            event.currentTarget.blur()
            if (recording) {
              onCancel()
            } else {
              onRecord()
            }
          }}
        >
          {recording ? t('shortcutCancel') : t('shortcutChange')}
        </button>
        <button
          type="button"
          disabled={disabled || recording}
          onClick={(event) => {
            event.currentTarget.blur()
            onReset()
          }}
        >
          {t('shortcutReset')}
        </button>
      </div>
      {error && (
        <span className="muted text-[0.875rem] text-muted" role="alert">
          {error}
        </span>
      )}
    </div>
  )
}

export function TypingSettings({ settings, onPatch, i18n }: SettingsColumnProps) {
  const { t } = i18n
  const [recording, setRecording] = useState<keyof ShortcutSettings | null>(
    null,
  )
  const [shortcutError, setShortcutError] = useState<string>()
  const hintKey = `pace.${settings.paceLevel}Hint` as MessageKey

  useEffect(() => {
    if (recording === null) {
      return
    }
    const target = recording
    function handleKeyDown(event: KeyboardEvent): void {
      event.preventDefault()
      event.stopImmediatePropagation()
      if (event.key === 'Escape') {
        setShortcutError(undefined)
        setRecording(null)
        return
      }
      if (isModifierCode(event.code)) {
        return
      }
      const candidate: Shortcut = {
        code: event.code,
        ctrl: event.ctrlKey,
        meta: event.metaKey,
        alt: event.altKey,
        shift: event.shiftKey,
      }
      if (needsModifier(candidate)) {
        setShortcutError(t('shortcutNeedsModifier'))
        return
      }
      if (isReservedShortcut(candidate)) {
        setShortcutError(t('shortcutReserved'))
        return
      }
      setShortcutError(undefined)
      onPatch({
        shortcuts: {
          ...settings.shortcuts,
          [target]: candidate,
        },
      })
      setRecording(null)
    }
    window.addEventListener('keydown', handleKeyDown, true)
    return () => {
      window.removeEventListener('keydown', handleKeyDown, true)
    }
  }, [recording, settings.shortcuts, onPatch, t])

  function keyLabel(code: string): string | undefined {
    const key: MessageKey | undefined =
      code === 'Enter'
        ? 'key.Enter'
        : code === 'Space'
          ? 'key.Space'
          : code === 'Backspace'
            ? 'key.Backspace'
            : code === 'Tab'
              ? 'key.Tab'
              : undefined
    return key ? t(key) : undefined
  }

  function shortcutField(
    key: keyof ShortcutSettings,
    label: MessageKey,
  ): React.ReactNode {
    return (
      <ShortcutField
        label={t(label)}
        value={settings.shortcuts[key]}
        recording={recording === key}
        disabled={recording !== null}
        error={recording === key ? shortcutError : undefined}
        keyLabel={keyLabel}
        i18n={i18n}
        onRecord={() => {
          setShortcutError(undefined)
          setRecording(key)
        }}
        onCancel={() => {
          setShortcutError(undefined)
          setRecording(null)
        }}
        onReset={() =>
          onPatch({
            shortcuts: {
              ...settings.shortcuts,
              [key]: DEFAULT_SHORTCUTS[key],
            },
          })
        }
      />
    )
  }

  return (
    <div className="settings-column grid min-w-0 content-start gap-4">
      <h3 className="m-0 text-base">{t('settingsTyping')}</h3>
      <Field label={t('pace')}>
        <select
          className="select-control"
          value={settings.paceLevel}
          onChange={(event) =>
            onPatch({
              paceLevel: event.target.value as AppSettings['paceLevel'],
            })
          }
        >
          {PACE_LEVELS.map((level) => (
            <option key={level} value={level}>
              {t(`pace.${level}` as MessageKey)}
            </option>
          ))}
        </select>
      </Field>
      {hasMessage(hintKey) && (
        <p className="muted text-[0.875rem] text-muted">{t(hintKey)}</p>
      )}
      <LayoutSwitcher
        value={settings.layoutId}
        language={settings.contentLanguage}
        label={t('layout')}
        onChange={(layoutId) => onPatch({ layoutId })}
      />
      <Field label={t('errorMode')}>
        <select
          className="select-control"
          value={settings.errorMode}
          onChange={(event) =>
            onPatch({
              errorMode: event.target.value as AppSettings['errorMode'],
            })
          }
        >
          <option value="block">{t('errorMode.block')}</option>
          <option value="advance">{t('errorMode.advance')}</option>
        </select>
      </Field>
      <div className="shortcut-settings grid gap-3 [&_p]:m-0">
        <h4 className="m-0 text-[0.9rem] text-muted">{t('shortcuts')}</h4>
        <p className="muted text-[0.875rem] text-muted">{t('shortcutHint')}</p>
        {shortcutField('start', 'startShortcut')}
        {shortcutField('pause', 'pauseShortcut')}
        {shortcutField('nextLesson', 'nextLessonShortcut')}
      </div>
    </div>
  )
}
