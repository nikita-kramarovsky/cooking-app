type Props = {
  servings: number
  onChange: (servings: number) => void
}

const buttonClass =
  'size-11 rounded border border-line-strong text-lg hover:border-brand disabled:opacity-50'

export function ServingsStepper({ servings, onChange }: Props) {
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        aria-label="Fewer servings"
        disabled={servings <= 1}
        onClick={() => onChange(servings - 1)}
        className={buttonClass}
      >
        −
      </button>
      <span aria-live="polite">
        {servings} {servings === 1 ? 'serving' : 'servings'}
      </span>
      <button
        type="button"
        aria-label="More servings"
        onClick={() => onChange(servings + 1)}
        className={buttonClass}
      >
        +
      </button>
    </div>
  )
}
