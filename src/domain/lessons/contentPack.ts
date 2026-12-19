import { lessonsDb } from '../../storage/lessonsDb'
import {
  CONTENT_FORMAT_VERSION,
  PACK_FORMAT,
  isRecord,
  isSupportedContentVersion,
} from './contentValidation'
import {
  clearContentCache,
  loadContent,
  refreshStatus,
} from './contentLoader'
import { parseLessonContent } from './contentParsing'
import { getLessonMeta, isKnownLessonId } from './registry'
import type { LessonContent } from './types'

export interface ContentPack {
  format: string
  formatVersion: number
  exportedAt: number
  description: string
  items: Record<string, LessonContent>
}

export interface ParsedPack {
  exportedAt: number
  description: string
  items: { id: string; document: LessonContent }[]
  skipped: string[]
}

export interface ApplyResult {
  applied: string[]
  conflicts: string[]
}

export async function exportPack(
  ids: readonly string[],
  description = '',
): Promise<ContentPack> {
  const items: Record<string, LessonContent> = {}
  for (const id of ids) {
    if (!isKnownLessonId(id)) {
      continue
    }
    items[id] = await loadContent(id)
  }
  return {
    format: PACK_FORMAT,
    formatVersion: CONTENT_FORMAT_VERSION,
    exportedAt: Date.now(),
    description: description.trim(),
    items,
  }
}

export function packToJson(pack: ContentPack): string {
  return `${JSON.stringify(pack, null, 2)}\n`
}

export function parsePack(text: string): ParsedPack {
  const value: unknown = JSON.parse(text)
  if (
    !isRecord(value) ||
    value.format !== PACK_FORMAT ||
    !isSupportedContentVersion(value.formatVersion) ||
    !isRecord(value.items)
  ) {
    throw new Error('Not a KB Solo content pack')
  }
  const items: ParsedPack['items'] = []
  const skipped: string[] = []
  for (const [id, raw] of Object.entries(value.items)) {
    const meta = getLessonMeta(id)
    if (!meta?.kind) {
      skipped.push(id)
      continue
    }
    try {
      items.push({
        id,
        document: parseLessonContent(raw, meta),
      })
    } catch {
      skipped.push(id)
    }
  }
  return {
    exportedAt: typeof value.exportedAt === 'number' ? value.exportedAt : 0,
    description:
      typeof value.description === 'string' ? value.description.trim() : '',
    items,
    skipped,
  }
}

export async function applyPack(
  pack: ParsedPack,
  overwrite: boolean | ReadonlySet<string> = false,
): Promise<ApplyResult> {
  const applied: string[] = []
  const conflicts: string[] = []
  for (const { id, document } of pack.items) {
    const existing = await lessonsDb.getOverride(id)
    const approved =
      overwrite === true || (overwrite instanceof Set && overwrite.has(id))
    if (existing && !approved) {
      conflicts.push(id)
      continue
    }
    await lessonsDb.putOverride({ id, document, updatedAt: Date.now() })
    clearContentCache(id)
    applied.push(id)
  }
  void refreshStatus()
  return { applied, conflicts }
}
