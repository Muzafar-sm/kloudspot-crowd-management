import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { getSites } from '@/services/sites.service'
import { toApiError } from '@/services/api'
import { isoDayInZone } from '@/lib/time'
import { useNow } from '@/hooks/useNow'
import type { Site } from '@/types/api'

const SITE_KEY = 'ks.selectedSite'
const DAY_KEY = 'ks.selectedDay'
const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/

interface SiteContextValue {
  sites: Site[]
  site: Site | null
  loading: boolean
  error: string | null
  selectSite: (siteId: string) => void
  reload: () => void
  /** Selected local day (`YYYY-MM-DD`) in the site's timezone. */
  day: string
  setDay: (day: string) => void
  today: string
  isToday: boolean
}

const SiteContext = createContext<SiteContextValue | null>(null)

export function SiteProvider({ children }: { children: ReactNode }) {
  const [sites, setSites] = useState<Site[]>([])
  const [siteId, setSiteId] = useState<string | null>(() => localStorage.getItem(SITE_KEY))
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  // Kept per browser tab so a refresh preserves the day being inspected.
  const [dayOverride, setDayOverride] = useState<string | null>(() => {
    const saved = sessionStorage.getItem(DAY_KEY)
    return saved && ISO_DAY.test(saved) ? saved : null
  })

  useEffect(() => {
    const controller = new AbortController()
    getSites(controller.signal)
      .then((list) => {
        setSites(list)
        setLoading(false)
      })
      .catch((e: unknown) => {
        const err = toApiError(e)
        if (err.isCanceled) return
        setError(err.message)
        setLoading(false)
      })
    return () => controller.abort()
  }, [attempt])

  const site = useMemo(() => sites.find((s) => s.siteId === siteId) ?? sites[0] ?? null, [sites, siteId])

  const selectSite = useCallback((id: string) => {
    setSiteId(id)
    localStorage.setItem(SITE_KEY, id)
  }, [])

  const reload = useCallback(() => {
    setLoading(true)
    setError(null)
    setAttempt((n) => n + 1)
  }, [])

  const timeZone = site?.timezone ?? 'UTC'
  // Ticks once a minute so "today" rolls over at the site's midnight.
  const now = useNow(60_000)
  const today = isoDayInZone(now, timeZone)
  const day = dayOverride && dayOverride <= today ? dayOverride : today
  const setDay = useCallback(
    (d: string) => {
      if (!ISO_DAY.test(d)) return
      if (d >= today) {
        sessionStorage.removeItem(DAY_KEY)
        setDayOverride(null)
      } else {
        sessionStorage.setItem(DAY_KEY, d)
        setDayOverride(d)
      }
    },
    [today],
  )

  const value = useMemo<SiteContextValue>(
    () => ({ sites, site, loading, error, selectSite, reload, day, setDay, today, isToday: day === today }),
    [sites, site, loading, error, selectSite, reload, day, setDay, today],
  )

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSite(): SiteContextValue {
  const ctx = useContext(SiteContext)
  if (!ctx) throw new Error('useSite must be used within SiteProvider')
  return ctx
}
