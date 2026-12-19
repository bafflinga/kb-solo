import type { ContentLanguage } from '../../domain/types'
import { isUnlocked } from '../../domain/lessons/registry'
import type { LessonMeta } from '../../domain/lessons/types'
import type { LessonProgress } from '../../storage/progress'
import { useI18n } from '../../i18n'
import { LessonCard } from './LessonCard'
import { LANGUAGE_LABEL } from '../../domain/languages'

export interface LessonPickerProps {
  lessons: LessonMeta[]
  language: ContentLanguage
  progress: LessonProgress[]
  completedIds: ReadonlySet<string>
  lessonIds?: ReadonlySet<string>
  unlockAll?: boolean
  onSelect(id: string): void
  onHover?(id: string | null): void
}

export function LessonPicker({
  lessons,
  language,
  progress,
  completedIds,
  lessonIds,
  unlockAll = false,
  onSelect,
  onHover,
}: LessonPickerProps) {
  const { t } = useI18n()
  const records = new Map(progress.map((item) => [item.lessonId, item]))

  return (
    <section className="panel grid gap-4">
      <h2 className="m-0 text-[1.1rem]">{t('selectLesson')}</h2>
      <h3>
        {LANGUAGE_LABEL[language]} ·{' '}
        {t('lessonCompletedCount', { count: lessons.length })}
      </h3>
      <ul className="lesson-list m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-2 p-0">
        {lessons.map((meta) => {
          const record = records.get(meta.id)
          return (
            <LessonCard
              key={meta.id}
              meta={meta}
              stars={record?.stars ?? 0}
              bestNetWpm={record?.bestNetWpm ?? 0}
              unlocked={unlockAll || isUnlocked(meta, completedIds, lessonIds)}
              onSelect={() => onSelect(meta.id)}
              onHover={onHover}
            />
          )
        })}
      </ul>
    </section>
  )
}
