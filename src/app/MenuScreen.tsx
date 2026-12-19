import type { KeyboardController } from '../components/Keyboard/keyboardController'
import type { Code, ContentLanguage, Layout } from '../domain/types'
import type { LessonMeta } from '../domain/lessons/types'
import type { LessonProgress } from '../storage/progress'
import { Field } from '../components/Field'
import { Keyboard } from '../components/Keyboard/Keyboard'
import { LanguageSelect } from '../components/LanguageSelect'
import { LessonPicker } from '../components/LessonPicker/LessonPicker'
import { useI18n } from '../i18n'
import { navigate } from './useHashRoute'

export interface MenuScreenProps {
  contentLanguage: ContentLanguage
  onContentLanguageChange(language: ContentLanguage): void
  previewLayout: Layout
  menuKeyboard: KeyboardController
  previewCodes: Code[] | undefined
  keyLabels: Partial<Record<Code, string>>
  lessons: LessonMeta[]
  progress: LessonProgress[]
  completedIds: ReadonlySet<string>
  shownIds: ReadonlySet<string>
  unlockAll: boolean
  onHover(id: string | null): void
}

export function MenuScreen({
  contentLanguage,
  onContentLanguageChange,
  previewLayout,
  menuKeyboard,
  previewCodes,
  keyLabels,
  lessons,
  progress,
  completedIds,
  shownIds,
  unlockAll,
  onHover,
}: MenuScreenProps) {
  const { t } = useI18n()
  return (
    <>
      <section className="panel grid gap-4">
        <div className="menu-controls flex flex-wrap gap-4">
          <Field row label={t('contentLanguage')}>
            <LanguageSelect
              value={contentLanguage}
              onChange={onContentLanguageChange}
            />
          </Field>
        </div>
        <Keyboard
          layout={previewLayout}
          controller={menuKeyboard}
          focusCodes={previewCodes}
          labels={keyLabels}
        />
      </section>
      <LessonPicker
        lessons={lessons}
        language={contentLanguage}
        progress={progress}
        completedIds={completedIds}
        lessonIds={shownIds}
        unlockAll={unlockAll}
        onSelect={(id) => navigate(`#/lesson/${encodeURIComponent(id)}`)}
        onHover={onHover}
      />
    </>
  )
}
