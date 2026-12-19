import type { EngineState } from '../../domain/engine'
import type { Score } from '../../domain/scoring'
import { useI18n } from '../../i18n/useI18n'

export interface HudProps {
  state: EngineState
  score: Score
  liveWpm: number
}

export function formatTime(elapsedMs: number): string {
  const totalSeconds = Math.max(0, Math.floor(elapsedMs / 1000))
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

export function Hud({ state, score, liveWpm }: HudProps) {
  const { t, n } = useI18n()
  const finished = state.status === 'success' || state.status === 'failure'
  const wpm = finished ? Math.round(score.netWpm) : Math.round(liveWpm)
  const accuracy = Math.round(score.accuracy * 100)
  const total = state.cues.length
  const current =
    state.status === 'success' ? total : Math.min(state.cueIndex, total)
  const limit = state.timeLimitMs
  const overPace = limit !== null && state.elapsedMs > limit

  return (
    <section className="hud grid gap-3 rounded-2xl border border-soft bg-panel px-4 py-[10px] max-[600px]:p-[14px]">
      <dl className="hud-stats m-0 grid grid-cols-4 gap-3 max-[600px]:grid-cols-2 max-[600px]:gap-x-4 max-[600px]:gap-y-[10px]">
        <div className="hud-stat grid gap-[2px]">
          <dt className="text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-muted">
            {t('wpm')}
          </dt>
          <dd className="m-0 text-[clamp(1.15rem,2.4vw,1.5rem)] tabular-nums">
            {n(wpm)}
          </dd>
        </div>
        <div className="hud-stat grid gap-[2px]">
          <dt className="text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-muted">
            {t('accuracy')}
          </dt>
          <dd className="m-0 text-[clamp(1.15rem,2.4vw,1.5rem)] tabular-nums">
            {n(accuracy)}%
          </dd>
        </div>
        <div
          className="hud-stat grid gap-[2px]"
          data-over-pace={overPace ? 'true' : undefined}
        >
          <dt className="text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-muted data-[over-pace=true]:text-warn">
            {overPace
              ? t('overPace')
              : limit !== null
                ? t('timeLeft')
                : t('time')}
          </dt>
          <dd className="m-0 text-[clamp(1.15rem,2.4vw,1.5rem)] tabular-nums data-[over-pace=true]:text-warn">
            {formatTime(
              limit !== null ? Math.max(0, limit - state.elapsedMs) : state.elapsedMs,
            )}
          </dd>
        </div>
        <div className="hud-stat grid gap-[2px]">
          <dt className="text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-muted">
            {t('errors')}
          </dt>
          <dd className="m-0 text-[clamp(1.15rem,2.4vw,1.5rem)] tabular-nums">
            {n(state.errors)}
          </dd>
        </div>
      </dl>
      <div className="hud-progress grid gap-[6px]">
        <div className="hud-progress-label flex justify-between text-[0.78rem] tabular-nums text-muted">
          <span>{t('progress')}</span>
          <span>
            {n(current)} / {n(total)}
          </span>
        </div>
        <div
          className="hud-progress-track h-2 overflow-hidden rounded-full bg-[#262b35]"
          role="progressbar"
          aria-label={t('progress')}
          aria-valuemin={0}
          aria-valuemax={Math.max(total, 1)}
          aria-valuenow={current}
          aria-valuetext={`${n(current)} / ${n(total)}`}
        >
          <span
            className="hud-progress-fill block h-full rounded-[inherit] bg-[linear-gradient(90deg,#7cc4ff,#3fbfa8)] transition-[width] duration-[160ms]"
            style={{
              width: total === 0 ? '0%' : `${(current / total) * 100}%`,
            }}
          />
        </div>
      </div>
    </section>
  )
}

export default Hud
