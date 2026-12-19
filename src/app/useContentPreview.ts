import { useEffect, useState } from 'react'
import { loadLessonContentMap } from '../domain/lessons/contentStore'
import type { LessonContentMap } from '../domain/lessons/types'
import type { ContentLanguage } from '../domain/types'

/**
 * Loads the full lesson content map for the active language, refreshed when
 * `version` changes (e.g. after a content edit).
 */
export function useContentPreview(
  language: ContentLanguage,
  version: number,
): LessonContentMap {
  const [content, setContent] = useState<LessonContentMap>({})

  useEffect(() => {
    let cancelled = false
    void loadLessonContentMap(language)
      .then((map) => {
        if (!cancelled) {
          setContent(map)
        }
      })
      .catch(() => {
        if (!cancelled) {
          setContent({})
        }
      })
    return () => {
      cancelled = true
    }
  }, [language, version])

  return content
}
