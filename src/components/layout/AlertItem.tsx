import { LogIn, LogOut, Activity } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { cn } from '@/lib/cn'
import type { CrowdAlert } from '@/types/realtime'
import { alertLocation, alertTitle, severityBar, severityLabel, severityTone } from './alertPresentation'

interface Props {
  alert: CrowdAlert
  siteNames: ReadonlyMap<string, string>
  timeLabel: string
  className?: string
}

export function AlertItem({ alert, siteNames, timeLabel, className }: Props) {
  const Icon = alert.action === 'entry' ? LogIn : alert.action === 'exit' ? LogOut : Activity
  return (
    <div className={cn('relative flex gap-3 overflow-hidden pl-4', className)}>
      <span className={cn('absolute inset-y-0 left-0 w-1', severityBar[alert.severity])} aria-hidden />
      <span
        className={cn(
          'mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full',
          alert.action === 'exit' ? 'bg-ink-100 text-ink-600' : 'bg-brand-50 text-brand-700',
        )}
      >
        <Icon className="h-4 w-4" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p className="truncate text-sm font-medium text-ink-900">{alertTitle(alert)}</p>
          <Badge tone={severityTone[alert.severity]}>{severityLabel[alert.severity]}</Badge>
        </div>
        <p className="mt-0.5 truncate text-xs text-ink-500">{alertLocation(alert, siteNames)}</p>
        <p className="mt-0.5 text-[11px] text-ink-400">{timeLabel}</p>
      </div>
    </div>
  )
}
