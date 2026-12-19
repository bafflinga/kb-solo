import { forwardRef } from 'react'
import type { InputHTMLAttributes, ReactNode } from 'react'

export interface CheckboxFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: ReactNode
}

/** A `<label class="field checkbox">` wrapping a checkbox input and its label. */
export const CheckboxField = forwardRef<HTMLInputElement, CheckboxFieldProps>(
  function CheckboxField({ label, ...inputProps }, ref) {
    return (
      <label className="field checkbox flex items-center gap-2">
        <input ref={ref} type="checkbox" {...inputProps} />
        <span>{label}</span>
      </label>
    )
  },
)
