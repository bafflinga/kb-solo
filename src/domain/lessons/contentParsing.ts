import { isLayoutId } from '../layout'
import type { ContentLanguage } from '../types'
import {
  contentAllowedCharsFor,
  isRecord,
  isSupportedContentVersion,
  parseValidatedLessonContent,
} from './contentValidation'
import { getLessonMeta } from './registry'
import type { LanguageContent, LessonContent, LessonMeta } from './types'

export function isLanguage(value: unknown): value is ContentLanguage {
  return value === 'en' || value === 'ru'
}

export function parseLessonContent(
  value: unknown,
  meta: LessonMeta,
): LessonContent {
  const kind = meta.kind
  if (!kind) {
    throw new Error(`Missing lesson kind for ${meta.id}`)
  }
  const canonicalLayoutId =
    isRecord(value) && isLayoutId(value.canonicalLayout)
      ? value.canonicalLayout
      : undefined
  return parseValidatedLessonContent(
    value,
    kind,
    contentAllowedCharsFor(meta, canonicalLayoutId),
  )
}

export function parseLanguageContent(
  value: unknown,
  language: ContentLanguage,
): LanguageContent {
  if (
    !isRecord(value) ||
    !isSupportedContentVersion(value.formatVersion) ||
    value.language !== language ||
    !isRecord(value.lessons)
  ) {
    throw new Error(`Invalid ${language} lesson content`)
  }
  const lessons: Record<string, LessonContent> = {}
  for (const [id, raw] of Object.entries(value.lessons)) {
    const meta = getLessonMeta(id)
    if (!meta?.kind) {
      throw new Error(`Unknown lesson in ${language} content: ${id}`)
    }
    lessons[id] = parseLessonContent(raw, meta)
  }
  return {
    formatVersion: value.formatVersion,
    language,
    lessons,
  }
}
