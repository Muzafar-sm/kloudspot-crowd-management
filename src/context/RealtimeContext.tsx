import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useAuth } from './AuthContext'
import { createRealtimeConnection, SOCKET_EVENTS } from '@/services/socket.service'
import { normalizeAlert, normalizeLiveOccupancy } from '@/services/realtime.normalize'
import type { ConnectionStatus, CrowdAlert, LiveOccupancyUpdate } from '@/types/realtime'
import type { Site } from '@/types/api'

const MAX_ALERTS = 100

/*
 * Three separate contexts so that a burst of alerts does not re-render the
 * occupancy chart, and occupancy ticks do not re-render the alert list.
 */
interface StatusValue {
  status: ConnectionStatus
  detail: string | null
}
interface OccupancyValue {
  /** Latest update keyed by `site:<id>` or `zone:<id>`. */
  latest: ReadonlyMap<string, LiveOccupancyUpdate>
}
interface AlertsValue {
  alerts: CrowdAlert[]
  unread: number
  markAllRead: () => void
  clear: () => void
  /** Subscribe to individual incoming alerts (used for toasts). */
  subscribe: (listener: (alert: CrowdAlert) => void) => () => void
}

const StatusContext = createContext<StatusValue | null>(null)
const OccupancyContext = createContext<OccupancyValue | null>(null)
const AlertsContext = createContext<AlertsValue | null>(null)

export function RealtimeProvider({ children }: { children: ReactNode }) {
  const { session, logout } = useAuth()
  const token = session?.token ?? null

  const [statusValue, setStatusValue] = useState<StatusValue>({ status: 'idle', detail: null })
  const [latest, setLatest] = useState<ReadonlyMap<string, LiveOccupancyUpdate>>(() => new Map())
  const [alerts, setAlerts] = useState<CrowdAlert[]>([])
  const [unread, setUnread] = useState(0)
  const listeners = useRef(new Set<(a: CrowdAlert) => void>())

  useEffect(() => {
    if (!token) return
    const conn = createRealtimeConnection(
      token,
      (status, detail) => setStatusValue({ status, detail: detail ?? null }),
      () => logout('Your session has expired. Please sign in again.'),
    )

    const onAlert = (payload: unknown) => {
      const alert = normalizeAlert(payload)
      if (!alert) return
      setAlerts((prev) => [alert, ...prev].slice(0, MAX_ALERTS))
      setUnread((n) => Math.min(n + 1, 999))
      listeners.current.forEach((l) => l(alert))
    }

    const onLiveOccupancy = (payload: unknown) => {
      // The server may send a single update or an array of per-zone updates.
      const items = Array.isArray(payload) ? payload : [payload]
      const updates = items.map((p) => normalizeLiveOccupancy(p)).filter((u): u is LiveOccupancyUpdate => u !== null)
      if (updates.length === 0) return
      setLatest((prev) => {
        const next = new Map(prev)
        for (const u of updates) {
          const key = u.zoneId ? `zone:${u.zoneId}` : u.siteId ? `site:${u.siteId}` : 'global'
          next.set(key, u)
        }
        return next
      })
    }

    conn.socket.on(SOCKET_EVENTS.alert, onAlert)
    conn.socket.on(SOCKET_EVENTS.liveOccupancy, onLiveOccupancy)

    // Development builds only: expose the socket so the event pipeline can be
    // exercised from devtools (see README → "Testing realtime locally").
    // Stripped from production bundles by Vite's dead-code elimination.
    const devWindow = window as unknown as { __ksSocket?: unknown }
    if (import.meta.env.DEV) devWindow.__ksSocket = conn.socket

    return () => {
      if (import.meta.env.DEV) delete devWindow.__ksSocket
      conn.socket.off(SOCKET_EVENTS.alert, onAlert)
      conn.socket.off(SOCKET_EVENTS.liveOccupancy, onLiveOccupancy)
      conn.dispose()
      setStatusValue({ status: 'idle', detail: null })
    }
  }, [token, logout])

  const markAllRead = useCallback(() => setUnread(0), [])
  const clear = useCallback(() => {
    setAlerts([])
    setUnread(0)
  }, [])
  const subscribe = useCallback((listener: (a: CrowdAlert) => void) => {
    listeners.current.add(listener)
    return () => {
      listeners.current.delete(listener)
    }
  }, [])

  const occupancyValue = useMemo(() => ({ latest }), [latest])
  const alertsValue = useMemo(
    () => ({ alerts, unread, markAllRead, clear, subscribe }),
    [alerts, unread, markAllRead, clear, subscribe],
  )

  return (
    <StatusContext.Provider value={statusValue}>
      <OccupancyContext.Provider value={occupancyValue}>
        <AlertsContext.Provider value={alertsValue}>{children}</AlertsContext.Provider>
      </OccupancyContext.Provider>
    </StatusContext.Provider>
  )
}

function useRequired<T>(ctx: React.Context<T | null>, name: string): T {
  const v = useContext(ctx)
  if (!v) throw new Error(`${name} must be used within RealtimeProvider`)
  return v
}

// eslint-disable-next-line react-refresh/only-export-components
export const useConnectionStatus = () => useRequired(StatusContext, 'useConnectionStatus')
// eslint-disable-next-line react-refresh/only-export-components
export const useAlerts = () => useRequired(AlertsContext, 'useAlerts')

/**
 * Live occupancy for a site: a site-level update if the server sends one,
 * otherwise the sum of the latest per-zone updates for that site's zones.
 * Sites and zones are matched by id or by name, since the payload format
 * is unconfirmed (see realtime.normalize.ts).
 */
// eslint-disable-next-line react-refresh/only-export-components
export function useLiveOccupancy(site: Site | null): LiveOccupancyUpdate | null {
  const { latest } = useRequired(OccupancyContext, 'useLiveOccupancy')
  return useMemo(() => {
    if (!site) return null
    const siteId = site.siteId
    const siteLevel = latest.get(`site:${site.siteId}`) ?? latest.get(`site:${site.name}`)
    const zones = site.zones
      .map((z) => latest.get(`zone:${z.zoneId}`) ?? latest.get(`zone:${z.name}`))
      .filter((u): u is LiveOccupancyUpdate => u !== undefined)
    if (zones.length > 0) {
      const newest = zones.reduce((a, b) => (b.receivedAt > a.receivedAt ? b : a))
      const zoneTotal = zones.reduce((sum, z) => sum + z.count, 0)
      if (!siteLevel || newest.receivedAt > siteLevel.receivedAt) {
        return { siteId, zoneId: null, count: zoneTotal, eventTime: newest.eventTime, receivedAt: newest.receivedAt }
      }
    }
    return siteLevel ?? null
  }, [latest, site])
}
