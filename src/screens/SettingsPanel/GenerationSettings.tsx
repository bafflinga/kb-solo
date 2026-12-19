import {
  MIN_PHRASE_WORD_OPTIONS,
  type AppSettings,
  type GenerationMinPhraseWords,
} from '../../app/settings'
import { areaIdsForSource } from '../../domain/lessons/generationAreas'
import type {
  GenerationAreaId,
  GenerationSentenceSource,
} from '../../domain/lessons/generationAreas'
import { getLayout, layoutForProfile, profileOf } from '../../domain/layout'
import type { MessageKey } from '../../i18n'
import { CheckboxField } from '../../components/CheckboxField'
import { Field } from '../../components/Field'
import { GenerationPreview } from '../../components/GenerationPreview'
import type { SettingsColumnProps } from './TypingSettings'

function getPreviewLayout(
  layoutId: AppSettings['layoutId'],
  language: AppSettings['contentLanguage'],
) {
  return getLayout(layoutForProfile(profileOf(layoutId), language))
}

export function GenerationSettings({
  settings,
  onPatch,
  i18n,
}: SettingsColumnProps) {
  const { t } = i18n
  return (
    <div className="settings-column grid min-w-0 content-start gap-4">
      <h3 className="m-0 text-base">{t('settingsGeneration')}</h3>
      <CheckboxField
        label={t('randomTemplates')}
        checked={settings.randomTemplates}
        onChange={(event) => onPatch({ randomTemplates: event.target.checked })}
      />
      <CheckboxField
        label={t('generatedContent')}
        checked={settings.generatedContent}
        onChange={(event) =>
          onPatch({ generatedContent: event.target.checked })
        }
      />
      {settings.generatedContent && (
        <>
          <p className="muted text-[0.875rem] text-muted">{t('generatedContentHint')}</p>
          <Field label={t('generationSentenceSource')}>
            <select
              className="select-control"
              value={settings.generationSentenceSource}
              onChange={(event) =>
                onPatch({
                  generationSentenceSource: event.target
                    .value as GenerationSentenceSource,
                })
              }
            >
              <option value="lorem">
                {t('generationSentenceSource.lorem')}
              </option>
              <option value="phrase">
                {t('generationSentenceSource.phrase')}
              </option>
            </select>
          </Field>
          <Field label={t('generationArea')}>
            <select
              className="select-control"
              value={settings.generationArea}
              onChange={(event) =>
                onPatch({
                  generationArea: event.target.value as
                    | GenerationAreaId
                    | 'random',
                })
              }
            >
              <option value="random">{t('generationArea.random')}</option>
              {areaIdsForSource(settings.generationSentenceSource).map((id) => (
                <option key={id} value={id}>
                  {t(`generationArea.${id}` as MessageKey)}
                </option>
              ))}
            </select>
          </Field>
          <p className="muted text-[0.875rem] text-muted">
            {t(
              settings.generationSentenceSource === 'phrase'
                ? 'generationAreaHintPhrase'
                : 'generationAreaHintLorem',
            )}
          </p>
          <Field label={t('generationMinPhraseWords')}>
            <select
              className="select-control"
              value={settings.generationMinPhraseWords}
              onChange={(event) =>
                onPatch({
                  generationMinPhraseWords: Number(
                    event.target.value,
                  ) as GenerationMinPhraseWords,
                })
              }
            >
              {MIN_PHRASE_WORD_OPTIONS.map((words) => (
                <option key={words} value={words}>
                  {t(`generationMinPhraseWords.${words}` as MessageKey)}
                </option>
              ))}
            </select>
          </Field>
          <p className="muted text-[0.875rem] text-muted">
            {t('generationMinPhraseWordsHint')}
          </p>
          <GenerationPreview
            language={settings.contentLanguage}
            layout={getPreviewLayout(
              settings.layoutId,
              settings.contentLanguage,
            )}
            area={settings.generationArea}
            source={settings.generationSentenceSource}
            minWords={settings.generationMinPhraseWords}
          />
        </>
      )}
    </div>
  )
}
