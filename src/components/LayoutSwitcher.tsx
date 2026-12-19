import { layoutsForLanguage } from '../domain/layout'
import type { ContentLanguage, LayoutId } from '../domain/types'
import { Field } from './Field'

interface LayoutSwitcherProps {
  value: LayoutId
  language: ContentLanguage
  label: string
  onChange(layoutId: LayoutId): void
}

export function LayoutSwitcher({
  value,
  language,
  label,
  onChange,
}: LayoutSwitcherProps) {
  return (
    <Field label={label}>
      <select
        className="select-control"
        value={value}
        onChange={(event) => onChange(event.target.value as LayoutId)}
      >
        {layoutsForLanguage(language).map((layout) => (
          <option key={layout.id} value={layout.id}>
            {layout.displayName}
          </option>
        ))}
      </select>
    </Field>
  )
}
