import type { FocusEvent } from 'react'
import type { LessonMeta } from '../../domain/lessons/types'
import type { Stars } from '../../domain/scoring'
import { useI18n } from '../../i18n'
import type { MessageKey } from '../../i18n'
import { starGlyphs } from './stars'

export interface LessonCardProps {
  meta: LessonMeta
  stars: Stars
  bestNetWpm: number
  unlocked: boolean
  onSelect(): void
  onHover?(id: string | null): void
}

export function LessonCard({
  meta,
  stars,
  bestNetWpm,
  unlocked,
  onSelect,
  onHover,
}: LessonCardProps) {
  const { t, n } = useI18n()

  return (
    <li>
      <button
        type="button"
        className="lesson-button flex w-full cursor-pointer items-center justify-between gap-2 rounded-md border border-line bg-input p-[0.7rem] text-left text-inherit not-aria-disabled:hover:border-accent aria-disabled:cursor-not-allowed aria-disabled:opacity-45"
        aria-disabled={unlocked ? undefined : true}
        title={unlocked ? undefined : t('locked')}
        onClick={() => {
          if (unlocked) {
            onSelect()
          }
        }}
        onMouseEnter={() => onHover?.(meta.id)}
        onMouseLeave={() => onHover?.(null)}
        onFocus={() => onHover?.(meta.id)}
        onBlur={(event: FocusEvent<HTMLButtonElement>) => {
          if (
            !event.currentTarget.contains(event.relatedTarget as Node | null)
          ) {
            onHover?.(null)
          }
        }}
      >
        <span className="lesson-card-main grid min-w-0 gap-[0.2rem]">
          <span className="lesson-title">{t(meta.titleKey as MessageKey)}</span>
          {bestNetWpm > 0 && (
            <span className="lesson-best muted text-[0.8rem] text-muted">
              {t('best')}: {n(bestNetWpm)} {t('wpm')}
            </span>
          )}
        </span>
        <span className="stars whitespace-nowrap text-stars" aria-label={t('stars')}>
          {starGlyphs(stars)}
        </span>
        {!unlocked && (
          <span className="visually-hidden absolute -m-px h-px w-px overflow-hidden whitespace-nowrap border-0 p-0 [clip:rect(0_0_0_0)] [clip-path:inset(50%)]">
            {t('locked')}
          </span>
        )}
      </button>
    </li>
  )
}
