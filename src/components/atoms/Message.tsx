import type { ReactNode } from 'react'

const tones = {
  error: { role: 'alert', style: 'text-sm text-danger' },
  success: { role: 'status', style: 'text-sm text-brand-dark' },
  muted: { role: undefined, style: 'text-muted' },
}

type Props = {
  tone?: keyof typeof tones
  className?: string
  children: ReactNode
}

export function Message({ tone = 'muted', className = '', children }: Props) {
  const { role, style } = tones[tone]
  return (
    <p role={role} className={`${style} ${className}`}>
      {children}
    </p>
  )
}
