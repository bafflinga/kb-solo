import { useEffect, useState } from 'react'
import { useI18n } from '../../i18n'
import type { MessageKey } from '../../i18n'
import { exportPack, packToJson } from '../../domain/lessons/contentStore'
import type { ContentPack } from '../../domain/lessons/contentStore'
import { lessonsFor } from '../../domain/lessons/registry'
import type { ContentLanguage, LayoutId } from '../../domain/types'
import { lessonsDb } from '../../storage/lessonsDb'
import { Field } from '../../components/Field'
import { LanguageSelect } from '../../components/LanguageSelect'
import { ContentEditor } from './ContentEditor'
import { ContentTransferDialog } from './ContentTransferDialog'

function packFileName(pack: ContentPack): string {
  const stamp = new Date(pack.exportedAt)
    .toISOString()
    .slice(0, 16)
    .replace(/[T:]/g, '-')
  const slug = pack.description
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40)
  return `kb-solo-${stamp}${slug ? `-${slug}` : ''}.json`
}

export interface ContentScreenProps {
  language: ContentLanguage
  layoutId: LayoutId
  onLayoutChange(layoutId: LayoutId): void
  version: number
  onChange(): void
  notify(message: string): void
  enabled: boolean
  hiddenIds: ReadonlySet<string>
  onToggleHidden(id: string, hidden: boolean): void
}

export function ContentScreen({
  language,
  layoutId,
  onLayoutChange,
  version,
  onChange,
  notify,
  enabled,
  hiddenIds,
  onToggleHidden,
}: ContentScreenProps) {
  const { t } = useI18n()
  const [activeLanguage, setActiveLanguage] = useState(language)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [exportIds, setExportIds] = useState<ReadonlySet<string>>(new Set())
  const [editedIds, setEditedIds] = useState<ReadonlySet<string>>(new Set())
  const [transferOpen, setTransferOpen] = useState(false)

  useEffect(() => {
    let cancelled = false
    void lessonsDb
      .allOverrides()
      .then((records) => {
        if (!cancelled) {
          setEditedIds(new Set(records.map((record) => record.id)))
        }
      })
      .catch(() => undefined)
    return () => {
      cancelled = true
    }
  }, [version])

  function toggleExport(id: string): void {
    setExportIds((previous) => {
      const next = new Set(previous)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  function setExportSelection(ids: readonly string[], selected: boolean): void {
    setExportIds((previous) => {
      const next = new Set(previous)
      for (const id of ids) {
        if (selected) {
          next.add(id)
        } else {
          next.delete(id)
        }
      }
      return next
    })
  }

  async function download(
    ids: readonly string[],
    description: string,
  ): Promise<void> {
    if (ids.length === 0) {
      notify(t('contentNoSelection'))
      return
    }
    const pack = await exportPack(ids, description)
    if (typeof URL.createObjectURL !== 'function') {
      return
    }
    const url = URL.createObjectURL(
      new Blob([packToJson(pack)], { type: 'application/json' }),
    )
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = packFileName(pack)
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <section className="panel content-screen min-w-0">
      <h2 className="m-0 text-[1.1rem]">{t('contentEditor')}</h2>
      <div className="content-columns grid grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] items-start gap-4 max-[900px]:grid-cols-1">
        <div className="content-column content-column-list grid min-w-0 content-start gap-4">
          <Field row label={t('contentLanguage')}>
            <LanguageSelect
              value={activeLanguage}
              onChange={(language) => {
                setActiveLanguage(language)
                setSelectedId(null)
              }}
            />
          </Field>
          <h3 className="m-0 text-base">{t('contentSelectLesson')}</h3>
          <ul className="content-lesson-list content-list grid-cols-1">
            {lessonsFor(activeLanguage).map((meta) => {
              const title = t(meta.titleKey as MessageKey)
              const kind = meta.kind
                ? t(`contentKind.${meta.kind}` as MessageKey)
                : ''
              const hidden = hiddenIds.has(meta.id)
              return (
                <li
                  className={
                    selectedId === meta.id
                      ? 'content-lesson-row selected flex flex-wrap items-center gap-2 rounded-md border border-accent bg-elevated px-[0.7rem] py-2'
                      : 'content-lesson-row flex flex-wrap items-center gap-2 rounded-md border border-line bg-input px-[0.7rem] py-2'
                  }
                  key={meta.id}
                >
                  {enabled && (
                    <label
                      className="content-lesson-hidden inline-flex cursor-pointer items-center gap-[0.3rem]"
                      title={t('contentHideLesson')}
                    >
                      <input
                        type="checkbox"
                        checked={hidden}
                        aria-label={t('contentHideLesson')}
                        onChange={(event) =>
                          onToggleHidden(meta.id, event.target.checked)
                        }
                      />
                      <span
                        aria-hidden="true"
                        className="content-eye text-base leading-none"
                      >
                        {hidden ? '🚫' : '👁'}
                      </span>
                    </label>
                  )}
                  <button
                    type="button"
                    className="content-lesson-button flex min-w-0 flex-1 cursor-pointer flex-wrap items-center justify-between gap-2 border-0 bg-transparent p-0 text-left text-inherit hover:text-accent"
                    aria-current={
                      selectedId === meta.id ? 'true' : undefined
                    }
                    onClick={() => setSelectedId(meta.id)}
                  >
                    <span>{title}</span>
                    <span className="muted">{kind}</span>
                  </button>
                  {editedIds.has(meta.id) && (
                    <span className="content-edited">
                      {t('contentEdited')}
                    </span>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
        <div className="content-column content-column-editor sticky top-4 grid max-h-[calc(100vh-2rem)] min-w-0 content-start gap-4 overflow-y-auto max-[900px]:static max-[900px]:max-h-none max-[900px]:overflow-visible">
          <div className="content-editor-toolbar sticky top-0 z-[1] flex justify-center bg-base pb-3 pt-1">
            <button type="button" onClick={() => setTransferOpen(true)}>
              {t('contentTransfer')}
            </button>
          </div>
          {selectedId ? (
            <ContentEditor
              id={selectedId}
              version={version}
              layoutId={layoutId}
              onLayoutChange={onLayoutChange}
              onChange={onChange}
              notify={notify}
            />
          ) : (
            <p className="muted content-editor-hint py-3">
              {t('contentEditorHint')}
            </p>
          )}
        </div>
      </div>
      {transferOpen && (
        <ContentTransferDialog
          language={activeLanguage}
          exportIds={exportIds}
          editedIds={editedIds}
          version={version}
          onChange={onChange}
          notify={notify}
          onToggleExport={toggleExport}
          onSetExport={setExportSelection}
          onDownload={(ids, description) => void download(ids, description)}
          onClose={() => setTransferOpen(false)}
        />
      )}
    </section>
  )
}
