import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../../i18n'
import type { MessageKey } from '../../i18n'
import { lessonsFor } from '../../domain/lessons/registry'
import type { ContentLanguage } from '../../domain/types'
import { CheckboxField } from '../../components/CheckboxField'
import { Field } from '../../components/Field'
import { LanguageSelect } from '../../components/LanguageSelect'
import { ContentImportPanel } from './ContentImportPanel'

export interface ContentTransferDialogProps {
  language: ContentLanguage
  exportIds: ReadonlySet<string>
  editedIds: ReadonlySet<string>
  version: number
  onChange(): void
  notify(message: string): void
  onToggleExport(id: string): void
  onSetExport(ids: readonly string[], selected: boolean): void
  onDownload(ids: readonly string[], description: string): void
  onClose(): void
}

export function ContentTransferDialog({
  language,
  exportIds,
  editedIds,
  version,
  onChange,
  notify,
  onToggleExport,
  onSetExport,
  onDownload,
  onClose,
}: ContentTransferDialogProps) {
  const { t } = useI18n()
  const [dialogLanguage, setDialogLanguage] = useState(language)
  const [description, setDescription] = useState('')
  const closeButton = useRef<HTMLButtonElement>(null)
  const selectAll = useRef<HTMLInputElement>(null)
  const visibleIds = lessonsFor(dialogLanguage).map((meta) => meta.id)
  const allSelected =
    visibleIds.length > 0 && visibleIds.every((id) => exportIds.has(id))
  const hasSome = visibleIds.some((id) => exportIds.has(id))

  useEffect(() => {
    if (selectAll.current) {
      selectAll.current.indeterminate = !allSelected && hasSome
    }
  }, [allSelected, hasSome])

  useEffect(() => {
    closeButton.current?.focus()
    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  return (
    <div
      className="content-dialog-backdrop fixed inset-0 z-50 grid place-items-center bg-[rgba(8,10,14,0.7)] p-4"
      onClick={onClose}
    >
      <div
        className="content-dialog grid max-h-[min(85vh,52rem)] w-[min(64rem,100%)] gap-4 overflow-y-auto rounded-[10px] border border-line bg-panel p-5 shadow-[0_20px_60px_rgba(0,0,0,0.55)]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="content-transfer-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="content-dialog-header flex items-center justify-between gap-4 [&_h2]:m-0 [&_h2]:text-[1.15rem]">
          <h2 id="content-transfer-title">{t('contentTransferTitle')}</h2>
          <button
            ref={closeButton}
            type="button"
            className="content-dialog-close grid h-8 w-8 cursor-pointer place-items-center rounded-full border border-line bg-input text-[1.1rem] leading-none text-inherit"
            aria-label={t('close')}
            onClick={onClose}
          >
            ×
          </button>
        </div>
        <div className="content-dialog-columns grid grid-cols-2 items-start gap-4 max-[900px]:grid-cols-1">
          <section className="content-dialog-column">
            <h3 className="m-0 text-base">{t('contentExportTitle')}</h3>
            <p className="muted text-[0.875rem] text-muted">
              {t('contentExportHint')}
            </p>
            <label className="field grid gap-[0.35rem]">
              <span>{t('contentPackDescription')}</span>
              <input
                type="text"
                value={description}
                maxLength={120}
                onChange={(event) => setDescription(event.target.value)}
              />
              <span className="muted text-[0.875rem] text-muted">
                {t('contentPackDescriptionHint')}
              </span>
            </label>
            <Field row label={t('contentLanguage')}>
              <LanguageSelect
                value={dialogLanguage}
                onChange={setDialogLanguage}
              />
            </Field>
            <div className="content-select-all-row">
              <CheckboxField
                ref={selectAll}
                label={t('contentSelectAllClear')}
                checked={allSelected}
                onChange={() => onSetExport(visibleIds, !hasSome)}
              />
            </div>
            <ul className="content-transfer-list m-0 grid max-h-[22rem] list-none gap-[0.35rem] overflow-y-auto p-0 [&_li]:flex [&_li]:items-center [&_li]:justify-between [&_li]:gap-2 [&_li]:rounded-md [&_li]:border [&_li]:border-line [&_li]:px-[0.6rem] [&_li]:py-[0.4rem]">
              {lessonsFor(dialogLanguage).map((meta) => {
                const title = t(meta.titleKey as MessageKey)
                return (
                  <li key={meta.id}>
                    <CheckboxField
                      label={title}
                      aria-label={title}
                      checked={exportIds.has(meta.id)}
                      onChange={() => onToggleExport(meta.id)}
                    />
                    {editedIds.has(meta.id) && (
                      <span className="content-edited">
                        {t('contentEdited')}
                      </span>
                    )}
                  </li>
                )
              })}
            </ul>
            <div className="content-actions content-actions-row">
              <button
                type="button"
                onClick={() => {
                  onDownload([...exportIds], description)
                  onClose()
                }}
              >
                {t('contentExportSelected')}
              </button>
              <button
                type="button"
                onClick={() => {
                  onDownload([...editedIds], description)
                  onClose()
                }}
              >
                {t('contentExportEdited')}
              </button>
            </div>
          </section>
          <section className="content-dialog-column">
            <ContentImportPanel
              version={version}
              onChange={onChange}
              notify={notify}
              onApplied={onClose}
            />
          </section>
        </div>
      </div>
    </div>
  )
}
