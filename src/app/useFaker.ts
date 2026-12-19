import type { Faker } from '@faker-js/faker'
import { useEffect, useState } from 'react'
import { loadFaker } from '../domain/lessons/fakerGenerator'
import type { ContentLanguage } from '../domain/types'

/**
 * Loads a Faker instance for the active content language when generated
 * content is enabled. Returns `undefined` while disabled or not yet loaded.
 */
export function useFaker(
  enabled: boolean,
  language: ContentLanguage,
): Faker | undefined {
  const [state, setState] = useState<{
    language: ContentLanguage
    instance: Faker
  }>()

  useEffect(() => {
    if (!enabled) {
      return
    }
    let active = true
    void loadFaker(language)
      .then((instance) => {
        if (active) {
          setState({ language, instance })
        }
      })
      .catch(() => {
        if (active) {
          setState(undefined)
        }
      })
    return () => {
      active = false
    }
  }, [enabled, language])

  return enabled && state?.language === language ? state.instance : undefined
}
