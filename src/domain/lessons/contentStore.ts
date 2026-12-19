/**
 * Barrel for lesson content: loading, parsing, overrides, packs and hooks.
 * Split into focused modules; this re-exports the public surface so existing
 * importers keep working.
 */
export {
  CONTENT_FORMAT_VERSION,
  PACK_FORMAT,
  contentAllowedCharsFor,
  validateLessonContent,
} from './contentValidation'
export type {
  AllowedCharsFor,
  ContentValidationCode,
  ContentValidationIssue,
} from './contentValidation'

export { isLanguage, parseLanguageContent, parseLessonContent } from './contentParsing'

export {
  clearContentCache,
  getContentStatus,
  loadContent,
  loadLanguage,
  loadLessonContentMap,
  loadManifest,
  refreshStatus,
  subscribeContent,
} from './contentLoader'
export type { ContentManifest, ContentStatus } from './contentLoader'

export { resetOverride, setOverride } from './contentOverrides'

export {
  applyPack,
  exportPack,
  packToJson,
  parsePack,
} from './contentPack'
export type { ApplyResult, ContentPack, ParsedPack } from './contentPack'

export { useContentCacheStatus, useLessonContent } from './useContent'
