type Props = {
  label?: string
  className?: string
}

export function Loading({ label = 'Loading…', className = '' }: Props) {
  return (
    <div role="status" className={`flex animate-appear items-center gap-2 text-muted ${className}`}>
      <span
        aria-hidden="true"
        className="size-4 animate-spin rounded-full border-2 border-line-strong border-t-brand motion-reduce:animate-none"
      />
      {label}
    </div>
  )
}
