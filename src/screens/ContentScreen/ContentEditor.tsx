import { useI18n } from '../../i18n'
import type { MessageKey } from '../../i18n'
import type { LayoutId } from '../../domain/types'
import { LayoutSwitcher } from '../../components/LayoutSwitcher'
import { ContentVariantList } from './ContentVariantList'
import { useContentEditor } from './useContentEditor'

export interface ContentEditorProps {
  id: string
  version: number
  layoutId: LayoutId
  onLayoutChange(layoutId: LayoutId): void
  onChange(): void
  notify(message: string): void
}

export function ContentEditor({
  id,
  version,
  layoutId,
  onLayoutChange,
  onChange,
  notify,
}: ContentEditorProps) {
  const i18n = useI18n()
  const { t } = i18n
  const editor = useContentEditor({ id, version, layoutId, onChange, notify })
  const {
    meta,
    activeLayout,
    allowedChars,
    focusCharsLabel,
    shipped,
    draft,
    error,
    busy,
    rejected,
    layoutSpecific,
    outsideChars,
    updateVariant,
    addVariant,
    removeVariant,
    moveVariant,
    save,
    reset,
    refresh,
    setError,
  } = editor

  if (!meta?.kind) {
    return null
  }

  return (
    <section className="panel content-editor min-w-0">
      <h3 className="m-0 text-base">
        {t(meta.titleKey as MessageKey)}{' '}
        <span className="muted">
          {t(`contentKind.${meta.kind}` as MessageKey)}
        </span>
      </h3>
      {meta.kind === 'words' && (
        <p className="muted text-[0.875rem] text-muted">{t('contentWordsHint')}</p>
      )}
      {meta.kind === 'code' && (
        <p className="muted text-[0.875rem] text-muted">{t('contentCodeHint')}</p>
      )}
      {activeLayout && (
        <div className="content-layout-row flex flex-wrap items-end gap-4 [&_p]:m-0">
          <LayoutSwitcher
            value={layoutId}
            language={meta.language}
            label={t('layout')}
            onChange={onLayoutChange}
          />
          <p className="muted text-[0.875rem] text-muted">
            {t(layoutSpecific ? 'contentLayoutSpecific' : 'contentLayoutShared')}
          </p>
        </div>
      )}
      {allowedChars && (
        <p className="muted content-focus-hint text-[0.875rem] text-warn-fg">
          {t('contentFocusKeysHint', { chars: focusCharsLabel })}
        </p>
      )}
      <ContentVariantList
        draft={draft}
        kind={meta.kind}
        busy={busy}
        rejected={rejected}
        focusCharsLabel={focusCharsLabel}
        i18n={i18n}
        onUpdate={updateVariant}
        onMove={moveVariant}
        onRemove={removeVariant}
      />
      <button type="button" disabled={busy} onClick={addVariant}>
        {t('contentAddVariant')}
      </button>
      {error && (
        <p className="content-error" role="alert">
          {error}
        </p>
      )}
      <div className="content-actions content-actions-row">
        <button
          type="button"
          disabled={busy || draft.some((text) => outsideChars(text).length > 0)}
          onClick={() => void save()}
        >
          {t('contentSave')}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() =>
            void refresh().catch((cause: unknown) => setError(String(cause)))
          }
        >
          {t('contentDiscard')}
        </button>
        <button type="button" disabled={busy} onClick={() => void reset()}>
          {t('contentReset')}
        </button>
      </div>
      <details className="content-compare border-t border-hairline pt-3 [&_pre]:max-h-64 [&_pre]:overflow-auto [&_pre]:rounded-[4px] [&_pre]:border [&_pre]:border-line [&_pre]:bg-base [&_pre]:p-[0.6rem] [&_pre]:text-[0.8rem]">
        <summary>{t('contentCompare')}</summary>
        <pre>{shipped ? JSON.stringify(shipped.variants, null, 2) : ''}</pre>
      </details>
    </section>
  )
}
