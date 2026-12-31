import type { ReactNode } from 'react'

type Props = {
  title: string
  action?: ReactNode
}

/** Fixed height, so the title stays put whether or not there is an action. */
export function ScreenHeader({ title, action }: Props) {
  return (
    <div className="flex h-10 items-center justify-between">
      <h2 className="text-lg font-semibold">{title}</h2>
      {action}
    </div>
  )
}
