import { isLayoutId } from '../layout'
import type { LayoutId } from '../types'
import { canonicalLayoutFor, contentFocusCharsFor } from '../keyZones'
import type { LessonContent, LessonKind, LessonMeta } from './types'

export const CONTENT_FORMAT_VERSION = 2
export const LEGACY_CONTENT_FORMAT_VERSION = 1
export const PACK_FORMAT = 'kb-solo-content-pack'

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function isSupportedContentVersion(
  value: unknown,
): value is number {
  return (
    value === CONTENT_FORMAT_VERSION || value === LEGACY_CONTENT_FORMAT_VERSION
  )
}

export type ContentValidationCode =
  | 'format'
  | 'variants'
  | 'variant-shape'
  | 'focus-keys'

export interface ContentValidationIssue {
  code: ContentValidationCode
  message: string
}

/** Resolves the characters a lesson may use for the canonical set or a layout. */
export type AllowedCharsFor = (
  layoutId?: LayoutId,
) => ReadonlySet<string> | undefined

export function contentAllowedCharsFor(
  meta: LessonMeta,
  canonicalLayoutId?: LayoutId,
): AllowedCharsFor {
  const canonical =
    canonicalLayoutId ?? canonicalLayoutFor(meta)?.id ?? meta.layoutId
  return (layoutId) => contentFocusCharsFor(meta, layoutId ?? canonical)
}

export function validateLessonContent(
  value: unknown,
  kind: LessonKind,
  allowedCharsFor?: AllowedCharsFor,
): ContentValidationIssue[] {
  if (!isRecord(value)) {
    return [{ code: 'format', message: 'Lesson content must be an object' }]
  }
  const issues: ContentValidationIssue[] = []
  if (!isSupportedContentVersion(value.formatVersion)) {
    issues.push({
      code: 'format',
      message: `Unsupported content format: ${String(value.formatVersion)}`,
    })
  }
  if (
    value.canonicalLayout !== undefined &&
    !isLayoutId(value.canonicalLayout)
  ) {
    issues.push({
      code: 'variants',
      message: `Unknown canonical layout: ${String(value.canonicalLayout)}`,
    })
  }
  if (!Array.isArray(value.variants)) {
    issues.push({
      code: 'variants',
      message: 'Lesson content must contain a variants array',
    })
    return issues
  }
  if (value.variants.length === 0) {
    issues.push({
      code: 'variants',
      message: 'At least one variant is required',
    })
  }

  const sets: { variants: unknown[]; label: string; layoutId?: LayoutId }[] = [
    { variants: value.variants, label: '' },
  ]
  if (value.layoutVariants !== undefined) {
    if (!isRecord(value.layoutVariants)) {
      issues.push({
        code: 'variants',
        message: 'layoutVariants must be an object',
      })
    } else {
      for (const [layoutId, layoutSet] of Object.entries(
        value.layoutVariants,
      )) {
        if (!isLayoutId(layoutId)) {
          issues.push({
            code: 'variants',
            message: `Unknown layout in layoutVariants: ${layoutId}`,
          })
          continue
        }
        if (!Array.isArray(layoutSet) || layoutSet.length === 0) {
          issues.push({
            code: 'variants',
            message: `Invalid layout variants for ${layoutId}`,
          })
          continue
        }
        sets.push({ variants: layoutSet, label: ` (${layoutId})`, layoutId })
      }
    }
  }

  for (const set of sets) {
    set.variants.forEach((variant, index) => {
      const position = index + 1
      if (kind === 'words') {
        if (
          !Array.isArray(variant) ||
          variant.length === 0 ||
          variant.some((word) => typeof word !== 'string')
        ) {
          issues.push({
            code: 'variant-shape',
            message: `Invalid words variant ${position}${set.label}`,
          })
        }
      } else if (typeof variant !== 'string' || variant.trim().length === 0) {
        issues.push({
          code: 'variant-shape',
          message: `Invalid ${kind} variant ${position}${set.label}`,
        })
      }
    })
    const allowedChars = allowedCharsFor?.(set.layoutId)
    if (kind === 'drill' && allowedChars) {
      set.variants.forEach((variant, index) => {
        if (typeof variant !== 'string') {
          return
        }
        const outside = Array.from(variant).find(
          (char) => char.trim().length > 0 && !allowedChars.has(char),
        )
        if (outside !== undefined) {
          issues.push({
            code: 'focus-keys',
            message: `Variant ${index + 1}${set.label} uses ${JSON.stringify(outside)} outside the focus keys`,
          })
        }
      })
    }
  }
  return issues
}

export function parseValidatedLessonContent(
  value: unknown,
  kind: LessonKind,
  allowedCharsFor?: AllowedCharsFor,
): LessonContent {
  const issues = validateLessonContent(value, kind, allowedCharsFor)
  if (issues.length > 0) {
    throw new Error(issues[0]?.message)
  }
  const record = value as Record<string, unknown>
  const parsed: LessonContent = {
    formatVersion: record.formatVersion as number,
    variants: record.variants as unknown[],
  }
  if (isLayoutId(record.canonicalLayout)) {
    parsed.canonicalLayout = record.canonicalLayout
  }
  if (isRecord(record.layoutVariants)) {
    parsed.layoutVariants = record.layoutVariants as Partial<
      Record<LayoutId, unknown[]>
    >
  }
  return parsed
}
