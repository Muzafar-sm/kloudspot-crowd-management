import type { ReactNode } from 'react'
import { TrendingDown, TrendingUp, Minus, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Skeleton } from '@/components/ui/Skeleton'

export interface Comparison {
  /** Percent change, or null when the previous value is unavailable/zero. */
  pct: number | null
  label: string
}

interface KpiCardProps {
  title: string
  icon: LucideIcon
  value: string | null
  loading?: boolean
  error?: string | null
  onRetry?: () => void
  comparison?: Comparison | null
  footnote?: ReactNode
  badge?: ReactNode
  className?: string
}

function ComparisonLine({ comparison }: { comparison: Comparison }) {
  const { pct, label } = comparison
  if (pct === null) return <p className="text-xs text-ink-400">No data for {label} to compare</p>
  const rounded = Math.abs(pct) < 0.05 ? 0 : pct
  const Icon = rounded > 0 ? TrendingUp : rounded < 0 ? TrendingDown : Minus
  const tone = rounded > 0 ? 'text-success-600' : rounded < 0 ? 'text-danger-600' : 'text-ink-500'
  return (
    <p className="flex items-center gap-1.5 text-xs text-ink-500">
      <span className={cn('inline-flex items-center gap-1 font-semibold', tone)}>
        <Icon className="h-3.5 w-3.5" aria-hidden />
        {Math.abs(rounded).toFixed(Math.abs(rounded) < 10 ? 1 : 0)}%
      </span>
      <span>
        {rounded > 0 ? 'more than' : rounded < 0 ? 'less than' : 'no change vs'} {label}
      </span>
    </p>
  )
}

export function KpiCard({ title, icon: Icon, value, loading, error, onRetry, comparison, footnote, badge, className }: KpiCardProps) {
  return (
    <div className={cn('flex min-h-[132px] flex-col gap-2 p-5', className)}>
      <div className="flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-sm font-medium text-ink-700">
          <span className="grid h-7 w-7 place-items-center rounded-md bg-brand-50 text-brand-700">
            <Icon className="h-4 w-4" aria-hidden />
          </span>
          {title}
        </h3>
        {badge}
      </div>

      {loading && value === null ? (
        <div className="space-y-2 pt-1" aria-label={`Loading ${title}`}>
          <Skeleton className="h-8 w-28" />
          <Skeleton className="h-3 w-40" />
        </div>
      ) : error && value === null ? (
        <div role="alert" className="pt-1 text-sm text-danger-700">
          <p>Couldn't load {title.toLowerCase()}.</p>
          <p className="mt-0.5 text-xs text-ink-500">{error}</p>
          {onRetry && (
            <button type="button" onClick={onRetry} className="mt-1 text-xs font-medium text-brand-700 hover:underline">
              Retry
            </button>
          )}
        </div>
      ) : (
        <>
          <p className={cn('text-[28px] font-semibold leading-tight tracking-tight text-ink-900 tabular-nums', loading && 'opacity-60')}>
            {value ?? '—'}
          </p>
          <div className="mt-auto space-y-1">
            {comparison && <ComparisonLine comparison={comparison} />}
            {footnote && <p className="text-xs text-ink-400">{footnote}</p>}
          </div>
        </>
      )}
    </div>
  )
}
