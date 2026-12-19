import { useMemo } from 'react'
import { makeProvider } from '../../domain/lessons/curriculum'
import { useLessonContent } from '../../domain/lessons/contentStore'
import { getLessonMeta } from '../../domain/lessons/registry'
import { PlayScreen } from './PlayScreen'
import type { PlayScreenProps } from './PlayScreen'

export interface LessonGateProps extends Omit<PlayScreenProps, 'lesson'> {
  lessonId: string
}

export function LessonGate({ lessonId, ...props }: LessonGateProps) {
  const meta = getLessonMeta(lessonId)
  const content = useLessonContent(lessonId)
  const lesson = useMemo(
    () => (meta ? makeProvider(meta, content) : undefined),
    [meta, content],
  )
  if (!lesson) {
    return null
  }
  return <PlayScreen {...props} lesson={lesson} />
}
