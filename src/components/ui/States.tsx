import type { ReactNode } from 'react'
import { AlertTriangle, Inbox, RotateCw } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Button } from './Button'

interface StateProps {
  title: string
  description?: ReactNode
  className?: string
  compact?: boolean
}

export function EmptyState({ title, description, className, compact }: StateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center text-center', compact ? 'gap-1 py-6' : 'gap-2 py-12', className)}>
      <span className="grid h-10 w-10 place-items-center rounded-full bg-surface-muted text-ink-400">
        <Inbox className="h-5 w-5" aria-hidden />
      </span>
      <p className="text-sm font-medium text-ink-800">{title}</p>
      {description && <p className="max-w-sm text-xs text-ink-500">{description}</p>}
    </div>
  )
}

interface ErrorStateProps extends StateProps {
  onRetry?: () => void
}

export function ErrorState({ title, description, onRetry, className, compact }: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn('flex flex-col items-center justify-center text-center', compact ? 'gap-1 py-6' : 'gap-2 py-12', className)}
    >
      <span className="grid h-10 w-10 place-items-center rounded-full bg-danger-50 text-danger-600">
        <AlertTriangle className="h-5 w-5" aria-hidden />
      </span>
      <p className="text-sm font-medium text-ink-800">{title}</p>
      {description && <p className="max-w-sm text-xs text-ink-500">{description}</p>}
      {onRetry && (
        <Button variant="secondary" size="sm" className="mt-2" onClick={onRetry}>
          <RotateCw className="h-3.5 w-3.5" aria-hidden />
          Retry
        </Button>
      )}
    </div>
  )
}
