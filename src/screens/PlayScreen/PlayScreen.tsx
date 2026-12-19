import type { Faker } from '@faker-js/faker'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { ErrorMode } from '../../domain/engine'
import type {
  GenerationAreaId,
  GenerationSentenceSource,
} from '../../domain/lessons/generationAreas'
import { nextLesson } from '../../domain/lessons/registry'
import type { LessonMeta, LessonProvider } from '../../domain/lessons/types'
import type { Score, Stars } from '../../domain/scoring'
import type { Code, Layout, LayoutId } from '../../domain/types'
import {
  dismissLayoutMismatch,
  loadDismissedLayoutMismatch,
} from '../../app/layoutMismatchNotice'
import { DEFAULT_SHORTCUTS } from '../../app/shortcuts'
import type { ShortcutSettings } from '../../app/shortcuts'
import { useGlobalShortcut } from '../../app/useGlobalShortcut'
import { useTypingSession } from '../../app/useTypingSession'
import { navigate } from '../../app/useHashRoute'
import { play, unlockAudio } from '../../audio/audio'
import { useI18n } from '../../i18n'
import type { MessageKey } from '../../i18n'
import type { PaceLevel } from '../../domain/pacing'
import type { LessonProgress, LessonResult } from '../../storage/progress'
import { FingerGuide } from '../../components/FingerGuide/FingerGuide'
import { GenerationBadge } from '../../components/GenerationBadge'
import { Hud } from '../../components/Hud/Hud'
import { Keyboard } from '../../components/Keyboard/Keyboard'
import { KeyboardLiveRegion } from '../../components/Keyboard/KeyboardLiveRegion'
import { createKeyboardController } from '../../components/Keyboard/keyboardController'
import { Results } from '../../components/Results/Results'
import { TypingArea } from '../../components/TypingArea/TypingArea'

const KEY_FLASH_MS = 160

export interface PlayScreenProps {
  lesson: LessonProvider
  layout: Layout
  focusCodes?: readonly Code[]
  labels?: Partial<Record<Code, string>>
  errorMode: ErrorMode
  strictShift: boolean
  showFeedback?: boolean
  randomTemplates?: boolean
  generatedContent?: boolean
  faker?: Faker
  generationArea?: GenerationAreaId | 'random'
  generationSentenceSource?: GenerationSentenceSource
  generationMinPhraseWords?: number
  paceLevel?: PaceLevel
  suspended?: boolean
  shortcuts?: ShortcutSettings
  lessons?: readonly LessonMeta[]
  now?: () => number
  best?: LessonProgress
  onFinish?(result: LessonResult): void
}

export function PlayScreen({
  lesson,
  layout,
  focusCodes,
  labels,
  errorMode,
  strictShift,
  showFeedback = false,
  randomTemplates = false,
  generatedContent = false,
  faker,
  generationArea = 'random',
  generationSentenceSource = 'lorem',
  generationMinPhraseWords = 5,
  paceLevel = 'off',
  suspended = false,
  shortcuts = DEFAULT_SHORTCUTS,
  lessons,
  now,
  best,
  onFinish,
}: PlayScreenProps) {
  const { t, n } = useI18n()
  const [keyboard] = useState(createKeyboardController)
  const [dismissedMismatch, setDismissedMismatch] = useState<
    ReadonlySet<LayoutId>
  >(loadDismissedLayoutMismatch)
  const mismatchDismissed = dismissedMismatch.has(layout.id)
  const suspendedRef = useRef(false)
  const [previousBest] = useState(best)

  const session = useTypingSession({
    lesson,
    layout,
    errorMode,
    strictShift,
    randomTemplates,
    generatedContent,
    faker,
    generationArea,
    generationSentenceSource,
    generationMinPhraseWords,
    paceLevel,
    now,
  })
  const {
    state,
    nextChar,
    score,
    stars,
    liveWpm,
    countdown,
    feedback,
    lastKey,
    generation,
    start,
    pause,
    resume,
  } = session

  const finishRef = useRef<{
    score: Score
    stars: Stars
    paceLevel: PaceLevel
    onFinish?: (result: LessonResult) => void
  }>({ score, stars, paceLevel, onFinish })

  const previousStatusRef = useRef(state.status)
  const playedFeedbackRef = useRef(0)

  const begin = useCallback(() => {
    void unlockAudio()
    start()
  }, [start])

  useEffect(() => {
    finishRef.current = { score, stars, paceLevel, onFinish }
  }, [score, stars, paceLevel, onFinish])

  useEffect(() => {
    keyboard.setNextKey(nextChar?.code, nextChar?.needsShift ?? false)
  }, [keyboard, nextChar?.code, nextChar?.needsShift])

  useEffect(() => {
    if (lastKey === undefined) {
      return
    }
    const code = lastKey.code
    keyboard.setKeyState(code, lastKey.correct ? 'pressed' : 'error')
    const id = window.setTimeout(() => {
      keyboard.setKeyState(code, 'rest')
      if (state.status === 'running') {
        keyboard.setNextKey(nextChar?.code, nextChar?.needsShift ?? false)
      }
    }, KEY_FLASH_MS)
    return () => {
      window.clearTimeout(id)
      keyboard.setKeyState(code, 'rest')
    }
  }, [keyboard, lastKey, nextChar?.code, nextChar?.needsShift, state.status])

  useEffect(() => {
    if (suspended) {
      if (state.status === 'running') {
        suspendedRef.current = true
        pause()
      }
      return
    }
    if (suspendedRef.current) {
      suspendedRef.current = false
      if (state.status === 'paused') {
        resume()
      }
    }
  }, [suspended, state.status, pause, resume])

  useEffect(() => {
    const previous = previousStatusRef.current
    previousStatusRef.current = state.status
    if (state.status === previous) {
      return
    }
    const latest = finishRef.current
    if (state.status === 'success') {
      play('lessonSuccess')
      if (latest.stars > (previousBest?.stars ?? 0)) {
        play('starEarned')
      }
      latest.onFinish?.({
        lessonId: lesson.meta.id,
        paceLevel: latest.paceLevel,
        netWpm: latest.score.netWpm,
        accuracy: latest.score.accuracy,
        stars: latest.stars,
        completed: true,
        at: Date.now(),
      })
    } else if (state.status === 'failure') {
      play('lessonFailure')
      latest.onFinish?.({
        lessonId: lesson.meta.id,
        paceLevel: latest.paceLevel,
        netWpm: latest.score.netWpm,
        accuracy: latest.score.accuracy,
        stars: 0,
        completed: false,
        at: Date.now(),
      })
    }
  }, [state.status, lesson.meta.id, previousBest])

  useEffect(() => {
    if (lastKey === undefined) {
      return
    }
    play(lastKey.correct ? 'keypress' : 'error')
  }, [lastKey])

  useEffect(() => {
    if (feedback === undefined || feedback.id === playedFeedbackRef.current) {
      return
    }
    playedFeedbackRef.current = feedback.id
    if (feedback.kind === 'success' && state.status === 'running') {
      play('wordComplete')
    }
  }, [feedback, state.status])

  const finished = state.status === 'success' || state.status === 'failure'
  const language = lesson.meta.language
  const next = nextLesson(lesson.meta, lessons)

  const goToNext = useCallback(() => {
    if (next) {
      navigate(`#/lesson/${encodeURIComponent(next.id)}`)
    }
  }, [next])

  useGlobalShortcut({
    shortcut: shortcuts.nextLesson,
    enabled: !suspended && next !== undefined,
    onTrigger: goToNext,
  })
  useGlobalShortcut({
    shortcut: shortcuts.start,
    enabled: !suspended && (state.status === 'idle' || finished),
    onTrigger: begin,
  })
  useGlobalShortcut({
    shortcut: shortcuts.pause,
    enabled:
      !suspended && (state.status === 'running' || state.status === 'paused'),
    onTrigger: () => {
      if (state.status === 'running') {
        pause()
      } else if (state.status === 'paused') {
        resume()
      }
    },
  })

  return (
    <section className="play-screen grid gap-2 max-[600px]:gap-[14px]">
      <header className="play-header flex min-h-[33px] flex-wrap items-center gap-x-5 gap-y-3">
        <a
          href="#/"
          className="play-back text-muted no-underline hover:text-fg hover:underline"
        >
          ← {t('back')}
        </a>
        <h2 className="m-0 text-[1.1rem]">
          {t(lesson.meta.titleKey as MessageKey)}
        </h2>
        {state.status === 'running' && (
          <div className="play-controls flex justify-end gap-[10px]">
            <button
              type="button"
              className="cursor-pointer rounded-full border border-line bg-input px-4 py-[0.4rem] text-inherit hover:border-accent"
              onClick={(event) => {
                event.currentTarget.blur()
                pause()
              }}
            >
              {t('pause')}
            </button>
          </div>
        )}
      </header>

      {state.layoutMismatch && !mismatchDismissed && (
        <div
          className="play-banner flex flex-wrap items-center justify-between gap-[10px] rounded-[10px] border border-[#7a5a2b] bg-[rgba(245,160,76,0.12)] px-[14px] py-[10px] text-[0.9rem] text-warn-fg"
          role="status"
        >
          <span>{t('layoutMismatch', { layout: layout.displayName })}</span>
          <button
            type="button"
            className="cursor-pointer rounded-full border border-[#7a5a2b] bg-transparent px-[10px] py-[2px] text-inherit"
            onClick={(event) => {
              event.currentTarget.blur()
              dismissLayoutMismatch(layout.id)
              setDismissedMismatch(loadDismissedLayoutMismatch())
            }}
          >
            {t('dismiss')}
          </button>
        </div>
      )}

      {state.shiftHint && (
        <p className="play-hint m-0 text-[0.85rem] text-muted">
          {t('shiftHint')}
        </p>
      )}

      <Hud state={state} score={score} liveWpm={liveWpm} />
      <GenerationBadge generation={generation} />

      <div className="play-stage relative">
        <TypingArea state={state} showFeedback={showFeedback} lang={language} />

        {state.status === 'idle' && (
          <div className="play-overlay absolute inset-0 flex items-center justify-around gap-3 rounded-[18px] bg-[rgba(17,19,24,0.74)] p-5 text-center backdrop-blur-[2px] motion-reduce:backdrop-blur-none">
            <button
              type="button"
              className="play-primary cursor-pointer rounded-full border-0 bg-accent px-[1.4rem] py-[0.65rem] font-bold text-base hover:bg-accent-strong"
              onClick={(event) => {
                event.currentTarget.blur()
                begin()
              }}
            >
              {t('play')}
            </button>
          </div>
        )}

        {state.status === 'countdown' && (
          <div
            className="play-overlay absolute inset-0 flex items-center justify-around gap-3 rounded-[18px] bg-[rgba(17,19,24,0.74)] p-5 text-center backdrop-blur-[2px] motion-reduce:backdrop-blur-none"
            role="status"
            aria-live="polite"
            aria-label={t('play')}
          >
            <span className="play-countdown text-[clamp(4rem,14vw,8rem)] font-bold leading-none tabular-nums text-accent">
              {n(countdown)}
            </span>
          </div>
        )}

        {state.status === 'paused' && (
          <div
            className="play-overlay absolute inset-0 flex items-center justify-around gap-3 rounded-[18px] bg-[rgba(17,19,24,0.74)] p-5 text-center backdrop-blur-[2px] motion-reduce:backdrop-blur-none"
            role="status"
          >
            <p>{t('pause')}</p>
            <button
              type="button"
              className="play-primary cursor-pointer rounded-full border-0 bg-accent px-[1.4rem] py-[0.65rem] font-bold text-base hover:bg-accent-strong"
              onClick={(event) => {
                event.currentTarget.blur()
                resume()
              }}
            >
              {t('resume')}
            </button>
          </div>
        )}

        {finished && (
          <Results
            status={state.status === 'success' ? 'success' : 'failure'}
            stars={stars}
            score={score}
            elapsedMs={state.elapsedMs}
            errors={state.errors}
            previousBest={previousBest}
            hasNext={next !== undefined}
            onRetry={begin}
            onNext={goToNext}
            onBack={() => navigate('#/')}
          />
        )}
      </div>

      <FingerGuide finger={nextChar?.finger} />
      <Keyboard
        layout={layout}
        controller={keyboard}
        focusCodes={focusCodes}
        labels={labels}
      />
      <KeyboardLiveRegion
        layout={layout}
        code={nextChar?.code}
        character={nextChar?.char}
      />
    </section>
  )
}
