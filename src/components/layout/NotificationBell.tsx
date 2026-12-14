import { useCallback, useMemo, useRef, useState } from 'react'
import { Bell, BellOff } from 'lucide-react'
import { useAlerts, useConnectionStatus } from '@/context/RealtimeContext'
import { useSite } from '@/context/SiteContext'
import { useDismiss } from '@/hooks/useDismiss'
import { useNow } from '@/hooks/useNow'
import { formatRelative } from '@/lib/format'
import { EmptyState } from '@/components/ui/States'
import { AlertItem } from './AlertItem'

export function NotificationBell() {
  const { alerts, unread, markAllRead, clear } = useAlerts()
  const { status } = useConnectionStatus()
  const { sites } = useSite()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const now = useNow(open ? 10_000 : 60_000)
  const close = useCallback(() => setOpen(false), [])
  useDismiss(ref, open, close)

  const siteNames = useMemo(() => new Map(sites.map((s) => [s.siteId, s.name])), [sites])

  const toggle = () => {
    setOpen((o) => !o)
    markAllRead()
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={toggle}
        aria-label={unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'}
        aria-expanded={open}
        aria-haspopup="dialog"
        className="relative grid h-9 w-9 place-items-center rounded-full text-ink-600 hover:bg-surface-muted hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
      >
        <Bell className="h-5 w-5" aria-hidden />
        {unread > 0 && (
          <span className="absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-danger-500 px-1 text-[10px] font-semibold leading-none text-white ring-2 ring-white">
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Alerts"
          className="absolute right-0 z-50 mt-2 w-[min(24rem,calc(100vw-2rem))] animate-fade-in overflow-hidden rounded-lg border border-line bg-white shadow-pop"
        >
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-ink-900">Live alerts</p>
              <p className="text-xs text-ink-500">Entry and exit activity across all sites</p>
            </div>
            {alerts.length > 0 && (
              <button type="button" onClick={clear} className="text-xs font-medium text-brand-700 hover:underline">
                Clear
              </button>
            )}
          </div>
          <div className="max-h-[26rem] overflow-y-auto">
            {alerts.length === 0 ? (
              <EmptyState
                compact
                title="No alerts yet"
                description={
                  status === 'connected'
                    ? 'Connected to the live feed. New entry and exit events will appear here.'
                    : 'Waiting for the live feed connection.'
                }
              />
            ) : (
              <ul className="divide-y divide-line">
                {alerts.map((a) => (
                  <li key={a.id} className="py-3 pr-4">
                    <AlertItem alert={a} siteNames={siteNames} timeLabel={formatRelative(a.eventTime ?? a.receivedAt, now)} />
                  </li>
                ))}
              </ul>
            )}
          </div>
          {status !== 'connected' && (
            <p className="flex items-center gap-2 border-t border-line bg-surface-muted px-4 py-2 text-xs text-ink-500">
              <BellOff className="h-3.5 w-3.5" aria-hidden /> Live feed is not connected
            </p>
          )}
        </div>
      )}
    </div>
  )
}
