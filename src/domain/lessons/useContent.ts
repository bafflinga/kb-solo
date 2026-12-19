import { use, useEffect, useSyncExternalStore } from 'react'
import {
  getContentStatus,
  loadContent,
  refreshStatus,
  subscribeContent,
} from './contentLoader'
import type { ContentStatus } from './contentLoader'
import type { LessonContent } from './types'

export function useLessonContent(id: string): LessonContent {
  return use(loadContent(id))
}

export function useContentCacheStatus(): ContentStatus {
  useEffect(() => {
    void refreshStatus()
  }, [])
  return useSyncExternalStore(
    subscribeContent,
    getContentStatus,
    getContentStatus,
  )
}
