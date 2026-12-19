import type { I18nValue } from '../../i18n'
import type { LessonKind } from '../../domain/lessons/types'

export interface ContentVariantListProps {
  draft: string[]
  kind: LessonKind
  busy: boolean
  rejected: { index: number; keys: string } | null
  focusCharsLabel: string
  i18n: I18nValue
  onUpdate(index: number, value: string): void
  onMove(index: number, offset: number): void
  onRemove(index: number): void
}

export function ContentVariantList({
  draft,
  kind,
  busy,
  rejected,
  focusCharsLabel,
  i18n,
  onUpdate,
  onMove,
  onRemove,
}: ContentVariantListProps) {
  const { t } = i18n
  return (
    <ol className="content-variants content-list">
      {draft.map((text, index) => {
        const pressed =
          rejected !== null && rejected.index === index ? rejected.keys : ''
        return (
          <li
            className={
              pressed.length > 0
                ? 'content-variant invalid grid gap-[0.4rem] rounded-md border border-danger p-[0.6rem] shadow-[0_0_0_1px_rgba(255,154,154,0.35)]'
                : 'content-variant grid gap-[0.4rem] rounded-md border border-line p-[0.6rem]'
            }
            key={index}
          >
            <label className="field grid gap-[0.35rem]">
              <span>{t('contentVariant', { index: index + 1 })}</span>
              <textarea
                className="box-border w-full rounded-[4px] border border-line bg-base p-2 text-inherit [resize:vertical] aria-invalid:border-danger"
                rows={kind === 'code' ? 4 : 2}
                value={text}
                aria-invalid={pressed.length > 0}
                onChange={(event) => onUpdate(index, event.target.value)}
              />
            </label>
            {pressed.length > 0 && (
              <p className="content-error" role="alert">
                {t('contentFocusKeysPressed', {
                  keys: pressed,
                  chars: focusCharsLabel,
                })}
              </p>
            )}
            <div className="content-variant-actions content-actions-row">
              <button
                type="button"
                aria-label={t('contentMoveUp')}
                disabled={index === 0 || busy}
                onClick={() => onMove(index, -1)}
              >
                ↑
              </button>
              <button
                type="button"
                aria-label={t('contentMoveDown')}
                disabled={index === draft.length - 1 || busy}
                onClick={() => onMove(index, 1)}
              >
                ↓
              </button>
              <button
                type="button"
                disabled={draft.length === 1 || busy}
                onClick={() => onRemove(index)}
              >
                {t('contentRemoveVariant')}
              </button>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
