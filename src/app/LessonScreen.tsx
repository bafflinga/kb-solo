import type { Faker } from '@faker-js/faker'
import { Suspense } from 'react'
import type {
  GenerationAreaId,
  GenerationSentenceSource,
} from '../domain/lessons/generationAreas'
import type { LessonMeta } from '../domain/lessons/types'
import type { PaceLevel } from '../domain/pacing'
import type { Code, Layout } from '../domain/types'
import type { LessonProgress, LessonResult } from '../storage/progress'
import type { AppSettings } from './settings'
import { ContentErrorBoundary } from '../components/ContentErrorBoundary'
import { useI18n } from '../i18n'
import { LessonGate } from '../screens/PlayScreen/LessonGate'

export interface LessonScreenProps {
  lessonMeta: LessonMeta | undefined
  hidden: boolean
  lessonLayout: Layout
  focusCodes: Code[] | undefined
  keyLabels: Partial<Record<Code, string>>
  settings: AppSettings
  faker: Faker | undefined
  contentVersion: number
  suspended: boolean
  lessons: LessonMeta[]
  best: LessonProgress | undefined
  onFinish(result: LessonResult): void
}

export function LessonScreen({
  lessonMeta,
  hidden,
  lessonLayout,
  focusCodes,
  keyLabels,
  settings,
  faker,
  contentVersion,
  suspended,
  lessons,
  best,
  onFinish,
}: LessonScreenProps) {
  const { t } = useI18n()
  if (!lessonMeta || hidden) {
    return (
      <section className="panel">
        <h2>{t('play')}</h2>
        <p>{t('selectLesson')}</p>
        <a href="#/">{t('back')}</a>
      </section>
    )
  }
  return (
    <ContentErrorBoundary
      fallback={
        <section className="panel">
          <h2>{t('play')}</h2>
          <p>{t('contentError')}</p>
          <a href="#/">{t('back')}</a>
        </section>
      }
    >
      <Suspense
        fallback={
          <section className="panel">
            <h2>{t('play')}</h2>
            <p>{t('loadingContent')}</p>
          </section>
        }
      >
        <LessonGate
          key={`${lessonMeta.id}:${contentVersion}`}
          lessonId={lessonMeta.id}
          layout={lessonLayout}
          focusCodes={focusCodes}
          labels={keyLabels}
          errorMode={settings.errorMode}
          strictShift={settings.strictShift}
          showFeedback={settings.showFeedback}
          randomTemplates={settings.randomTemplates}
          generatedContent={settings.generatedContent}
          faker={faker}
          generationArea={settings.generationArea as GenerationAreaId | 'random'}
          generationSentenceSource={
            settings.generationSentenceSource as GenerationSentenceSource
          }
          generationMinPhraseWords={settings.generationMinPhraseWords}
          paceLevel={settings.paceLevel as PaceLevel}
          suspended={suspended}
          shortcuts={settings.shortcuts}
          lessons={lessons}
          best={best}
          onFinish={onFinish}
        />
      </Suspense>
    </ContentErrorBoundary>
  )
}
