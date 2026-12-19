import type { Score, Stars } from '../../domain/scoring'
import type { LessonProgress } from '../../storage/progress'
import { useI18n } from '../../i18n'
import { formatTime } from '../Hud/Hud'
import { starGlyphs } from '../LessonPicker/stars'

export interface ResultsProps {
  status: 'success' | 'failure'
  stars: Stars
  score: Score
  elapsedMs: number
  errors: number
  previousBest?: LessonProgress
  hasNext: boolean
  onRetry(): void
  onNext(): void
  onBack(): void
}

export function Results({
  status,
  stars,
  score,
  elapsedMs,
  errors,
  previousBest,
  hasNext,
  onRetry,
  onNext,
  onBack,
}: ResultsProps) {
  const { t, n } = useI18n()
  const wpm = Math.round(score.netWpm)
  const accuracy = Math.round(score.accuracy * 100)
  const newBest =
    previousBest !== undefined && score.netWpm > previousBest.bestNetWpm

  return (
    <div
      className="play-result results absolute inset-0 flex items-center justify-around gap-[14px] rounded-[18px] bg-[rgba(23,27,34,0.96)] p-5 text-center backdrop-blur-[2px] max-[600px]:static motion-reduce:backdrop-blur-none"
      role="status"
    >
      <h3 className="m-0 text-[1.3rem]">
        {status === 'success' ? t('lessonSuccess') : t('lessonFailure')}
      </h3>
      <div className="results-content grid gap-[0.2rem]">
        <p
          className="results-stars stars text-[2rem] tracking-[0.12em] text-stars"
          aria-label={t('stars')}
        >
          {starGlyphs(stars)}
        </p>
        <dl className="results-stats m-0 flex flex-wrap justify-center gap-x-6 gap-y-3">
          <div className="stat-cell">
            <dt className="stat-label">
              {t('wpm')}
            </dt>
            <dd className="stat-value">{n(wpm)}</dd>
          </div>
          <div className="stat-cell">
            <dt className="stat-label">
              {t('accuracy')}
            </dt>
            <dd className="stat-value">{n(accuracy)}%</dd>
          </div>
          <div className="stat-cell">
            <dt className="stat-label">
              {t('time')}
            </dt>
            <dd className="stat-value">
              {formatTime(elapsedMs)}
            </dd>
          </div>
          <div className="stat-cell">
            <dt className="stat-label">
              {t('errors')}
            </dt>
            <dd className="stat-value">{n(errors)}</dd>
          </div>
        </dl>
        {previousBest !== undefined && (
          <p className="results-best muted m-0 text-[0.875rem] text-muted">
            {t('best')}: {n(Math.round(previousBest.bestNetWpm))} {t('wpm')}
            {newBest && (
              <span className="results-new-best font-bold text-stars">
                {' '}
                · {t('newBest')}
              </span>
            )}
          </p>
        )}
      </div>
      <div className="results-actions grid justify-center gap-2">
        <button
          type="button"
          className="play-primary-slim cursor-pointer rounded-full border-0 bg-accent px-8 py-[0.2rem] font-bold text-base"
          onClick={(event) => {
            event.currentTarget.blur()
            onRetry()
          }}
        >
          {t('retry')}
        </button>
        {hasNext && (
          <button
            type="button"
            className="play-primary-slim cursor-pointer rounded-full border-0 bg-accent px-8 py-[0.2rem] font-bold text-base"
            onClick={(event) => {
              event.currentTarget.blur()
              onNext()
            }}
          >
            {t('nextLesson')}
          </button>
        )}
        <button
          type="button"
          className="cursor-pointer rounded-full border border-line bg-input px-8 py-[0.2rem] text-inherit hover:border-accent"
          onClick={(event) => {
            event.currentTarget.blur()
            onBack()
          }}
        >
          {t('backToMenu')}
        </button>
      </div>
    </div>
  )
}
