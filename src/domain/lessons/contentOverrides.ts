import { lessonsDb } from '../../storage/lessonsDb'
import { clearContentCache, refreshStatus } from './contentLoader'
import { parseLessonContent } from './contentParsing'
import { getLessonMeta } from './registry'
import type { LessonContent } from './types'

export async function setOverride(
  id: string,
  document: LessonContent,
): Promise<void> {
  const meta = getLessonMeta(id)
  if (!meta?.kind) {
    throw new Error(`Unknown lesson: ${id}`)
  }
  const parsed = parseLessonContent(document, meta)
  await lessonsDb.putOverride({ id, document: parsed, updatedAt: Date.now() })
  clearContentCache(id)
  void refreshStatus()
}

export async function resetOverride(id: string): Promise<void> {
  await lessonsDb.removeOverride(id)
  clearContentCache(id)
  void refreshStatus()
}
