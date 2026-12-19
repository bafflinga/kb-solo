import { useCallback } from 'react'
import { LANGUAGE_CODES, LANGUAGE_LABEL } from '../../domain/languages'
import type { PaceLevel } from '../../domain/pacing'
import type { LessonMeta } from '../../domain/lessons/types'
import type { LessonProgress } from '../../storage/progress'
import { useI18n } from '../../i18n'
import type { MessageKey } from '../../i18n'
import { starGlyphs } from '../../components/LessonPicker/stars'
import { navigate } from '../../app/useHashRoute'

export interface StatsScreenProps {
  progress: LessonProgress[]
  lessons: LessonMeta[]
  paceLevel?: PaceLevel
}

export function StatsScreen({
  progress,
  lessons,
  paceLevel = 'off',
}: StatsScreenProps) {
  const { t, n } = useI18n()
  const lessonIds = new Set(lessons.map((meta) => meta.id))
  const visibleProgress = progress.filter((item) =>
    lessonIds.has(item.lessonId),
  )
  const scored = visibleProgress.filter(
    (item) => item.completedAt !== undefined,
  )
  const records = new Map(scored.map((item) => [item.lessonId, item]))
  const completed = scored.length
  const attempts = visibleProgress.reduce((sum, item) => sum + item.attempts, 0)
  const bestWpm = scored.reduce(
    (max, item) => Math.max(max, item.bestNetWpm),
    0,
  )
  const averageAccuracy =
    scored.length === 0
      ? 0
      : scored.reduce((sum, item) => sum + item.bestAccuracy, 0) / scored.length

  const gotoLessonHandler = useCallback(
    (id: string) => () => {
      navigate(`#/lesson/${encodeURIComponent(id)}`)
    },
    [],
  )

  if (visibleProgress.length === 0) {
    return (
      <section className="panel stats-screen">
        <h2>{t('stats')}</h2>
        <p className="muted">
          {t('statsPace', { pace: t(`pace.${paceLevel}` as MessageKey) })}
        </p>
        <p className="muted">{t('statsEmpty')}</p>
      </section>
    )
  }

  return (
    <section className="panel stats-screen">
      <h2>{t('stats')}</h2>
      <p className="muted">
        {t('statsPace', { pace: t(`pace.${paceLevel}` as MessageKey) })}
      </p>
      <p>{t('lessonCompleted', { count: completed })}</p>
      <dl className="stats-overall m-0 flex flex-wrap gap-x-8 gap-y-4">
        <div className="stat-cell">
          <dt className="stat-label">
            {t('attempts')}
          </dt>
          <dd className="stat-value">{n(attempts)}</dd>
        </div>
        <div className="stat-cell">
          <dt className="stat-label">
            {t('best')} {t('wpm')}
          </dt>
          <dd className="stat-value">{n(bestWpm)}</dd>
        </div>
        <div className="stat-cell">
          <dt className="stat-label">
            {t('averageAccuracy')}
          </dt>
          <dd className="stat-value">
            {n(Math.round(averageAccuracy * 100))}%
          </dd>
        </div>
      </dl>

      {LANGUAGE_CODES.map((language) => {
        const rows = lessons.filter(
          (meta) => meta.language === language && records.has(meta.id),
        )
        if (rows.length === 0) {
          return null
        }
        return (
          <section key={language} className="stats-group">
            <h3 className="mb-2 mt-0 text-[0.95rem] text-subtle">
              {LANGUAGE_LABEL[language]} ·{' '}
              {t('lessonCompletedCount', { count: rows.length })}
            </h3>
            <ul className="stats-list m-0 grid list-none gap-[0.35rem] p-0">
              {rows.map((meta) => {
                const record = records.get(meta.id)
                return (
                  <li
                    key={meta.id}
                    className="stats-row grid cursor-pointer grid-cols-[1fr_auto_auto] items-center gap-3 rounded-md border border-[#2a2f3a] px-[0.6rem] py-[0.4rem] max-[600px]:grid-cols-[1fr_auto]"
                    onClick={gotoLessonHandler(meta.id)}
                  >
                    <span>{t(meta.titleKey as MessageKey)}</span>
                    <span className="stars" aria-label={t('stars')}>
                      {starGlyphs(record?.stars ?? 0)}
                    </span>
                    <span className="muted text-[0.875rem] text-muted">
                      {t('best')}: {n(record?.bestNetWpm ?? 0)} {t('wpm')}
                    </span>
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
    </section>
  )
}
