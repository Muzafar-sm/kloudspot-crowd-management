import { useEffect, useMemo, useState } from 'react'
import { X } from 'lucide-react'
import { useAlerts } from '@/context/RealtimeContext'
import { useSite } from '@/context/SiteContext'
import type { CrowdAlert } from '@/types/realtime'
import type { Site } from '@/types/api'
import { AlertItem } from './AlertItem'

const MAX_VISIBLE = 3

/** Alerts with no site information are shown everywhere; others must match by id or name. */
function alertConcernsSite(alert: CrowdAlert, site: Site): boolean {
  const ref = [alert.siteId, alert.siteName].filter((v): v is string => Boolean(v))
  if (ref.length === 0) return true
  return ref.some((v) => v === site.siteId || v.toLowerCase() === site.name.toLowerCase())
}
const TTL_MS = 6_000

/**
 * Transient toasts for incoming alerts about the selected site (alerts with
 * no site id are shown too). At most three are visible; the full history
 * lives in the notification bell.
 */
export function AlertToasts() {
  const { subscribe } = useAlerts()
  const { site, sites } = useSite()
  const [toasts, setToasts] = useState<CrowdAlert[]>([])
  const siteNames = useMemo(() => new Map(sites.map((s) => [s.siteId, s.name])), [sites])

  useEffect(
    () =>
      subscribe((alert) => {
        if (site && !alertConcernsSite(alert, site)) return
        setToasts((prev) => [alert, ...prev].slice(0, MAX_VISIBLE))
      }),
    [subscribe, site],
  )

  useEffect(() => {
    if (toasts.length === 0) return
    const oldest = toasts[toasts.length - 1]
    if (!oldest) return
    const remaining = Math.max(0, oldest.receivedAt + TTL_MS - Date.now())
    const id = window.setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== oldest.id)), remaining)
    return () => window.clearTimeout(id)
  }, [toasts])

  return (
    <div
      className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-2"
      role="region"
      aria-label="Live alert notifications"
      aria-live="polite"
    >
      {toasts.map((t) => (
        <div key={t.id} className="pointer-events-auto animate-toast-in rounded-lg border border-line bg-white py-3 pr-3 shadow-pop">
          <div className="flex items-start gap-1">
            <AlertItem alert={t} siteNames={siteNames} timeLabel="just now" className="flex-1" />
            <button
              type="button"
              onClick={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))}
              className="rounded p-1 text-ink-400 hover:bg-surface-muted hover:text-ink-700"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
