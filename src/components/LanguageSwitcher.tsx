import { LOCALES } from '../i18n'
import type { UiLocale } from '../i18n'

interface LanguageSwitcherProps {
  locale: UiLocale
  onChange(locale: UiLocale): void
  label: string
}

export function LanguageSwitcher({
  locale,
  onChange,
  label,
}: LanguageSwitcherProps) {
  return (
    <div
      className="language-switcher flex gap-1"
      role="group"
      aria-label={label}
    >
      {LOCALES.map((value) => (
        <button
          key={value}
          type="button"
          aria-pressed={value === locale}
          className={
            value === locale
              ? 'chip active cursor-pointer rounded-full border border-accent bg-accent px-[0.6rem] py-[0.25rem] text-base'
              : 'chip cursor-pointer rounded-full border border-line bg-transparent px-[0.6rem] py-[0.25rem] text-inherit'
          }
          onClick={(event) => {
            event.currentTarget.blur()
            onChange(value)
          }}
        >
          {value.toUpperCase()}
        </button>
      ))}
    </div>
  )
}
