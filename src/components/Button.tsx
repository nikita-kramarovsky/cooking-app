import type { ComponentProps } from 'react'

const variants = {
  primary:
    'rounded bg-brand px-4 py-2 font-medium text-white hover:bg-brand-dark disabled:opacity-50',
  link: 'text-brand-dark underline',
  quiet: 'text-muted underline',
  danger: 'text-danger underline',
}

type Props = ComponentProps<'button'> & { variant?: keyof typeof variants }

export function Button({
  variant = 'primary',
  type = 'button',
  className = '',
  ...props
}: Props) {
  return <button type={type} className={`${variants[variant]} ${className}`} {...props} />
}
