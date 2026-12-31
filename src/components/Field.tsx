import type { ComponentProps } from 'react'

const labelClass = 'block text-sm font-medium'
const controlClass =
  'mt-1 block w-full rounded border border-line-strong bg-surface px-3 py-2 text-base font-normal'

export function Field({ label, ...props }: ComponentProps<'input'> & { label: string }) {
  return (
    <label className={labelClass}>
      {label}
      <input className={controlClass} {...props} />
    </label>
  )
}

export function TextAreaField({
  label,
  ...props
}: ComponentProps<'textarea'> & { label: string }) {
  return (
    <label className={labelClass}>
      {label}
      <textarea className={controlClass} {...props} />
    </label>
  )
}
