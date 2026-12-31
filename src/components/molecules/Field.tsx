import { useId, type ComponentProps } from 'react'

const labelClass = 'block text-sm font-medium'
const controlClass =
  'mt-1 block w-full rounded border border-line-strong bg-surface px-3 py-2 text-base font-normal'

type FieldProps = ComponentProps<'input'> & { label: string; hint?: string }

export function Field({ label, hint, ...props }: FieldProps) {
  const hintId = useId()
  return (
    <div>
      <label className={labelClass}>
        {label}
        <input
          className={controlClass}
          aria-describedby={hint ? hintId : undefined}
          {...props}
        />
      </label>
      {hint && (
        <p id={hintId} className="mt-1 text-sm text-muted">
          {hint}
        </p>
      )}
    </div>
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
