import type { ReactNode } from 'react'

export interface FieldProps {
  label: ReactNode
  /** Use the horizontal `field-row` layout instead of the stacked `field`. */
  row?: boolean
  children: ReactNode
}

/** A `<label class="field">` (or `field-row`) with a label span and a control. */
export function Field({ label, row = false, children }: FieldProps) {
  return (
    <label
      className={
        row
          ? 'field-row flex items-center gap-[0.55rem]'
          : 'field grid gap-[0.35rem]'
      }
    >
      <span>{label}</span>
      {children}
    </label>
  )
}
