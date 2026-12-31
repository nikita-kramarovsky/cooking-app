import type { ComponentProps } from 'react'

// Text buttons are taller than they look, so they are easy to tap.
const textButton = 'inline-flex min-h-11 min-w-11 items-center underline'

const variants = {
  primary:
    'rounded bg-brand px-4 py-2 font-medium text-white hover:bg-brand-dark disabled:opacity-50',
  link: `${textButton} text-brand-dark`,
  quiet: `${textButton} text-muted`,
  danger: `${textButton} text-danger`,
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
