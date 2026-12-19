import { LANGUAGE_CODES, LANGUAGE_LABEL } from '../domain/languages'
import type { ContentLanguage } from '../domain/types'

export interface LanguageSelectProps {
  value: ContentLanguage
  onChange(language: ContentLanguage): void
}

/** A `<select>` of the available content languages. */
export function LanguageSelect({ value, onChange }: LanguageSelectProps) {
  return (
    <select
      className="select-control"
      value={value}
      onChange={(event) => onChange(event.target.value as ContentLanguage)}
    >
      {LANGUAGE_CODES.map((code) => (
        <option key={code} value={code}>
          {LANGUAGE_LABEL[code]}
        </option>
      ))}
    </select>
  )
}
