import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Film } from 'lucide-react'

export default function EmptyState({
  title,
  description,
  action,
  icon: Icon = Film,
  compact = false,
}: {
  title: string
  description?: string
  action?: ReactNode
  icon?: LucideIcon
  compact?: boolean
}) {
  return (
    <div className={`card flex flex-col items-center px-6 text-center ${compact ? 'py-10' : 'py-16'}`}>
      <span className="mb-4 grid h-12 w-12 place-items-center rounded-full bg-brand-soft text-brand">
        <Icon size={22} />
      </span>
      <h2 className="text-lg font-semibold text-fg">{title}</h2>
      {description ? <p className="mt-1.5 max-w-md text-sm text-muted">{description}</p> : null}
      {action ? <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div> : null}
    </div>
  )
}
