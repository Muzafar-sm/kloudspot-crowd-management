import { ChevronDown, MapPin } from 'lucide-react'
import { useSite } from '@/context/SiteContext'
import { Skeleton } from '@/components/ui/Skeleton'

export function SiteSelector() {
  const { sites, site, loading, error, selectSite, reload } = useSite()

  if (loading && !site) return <Skeleton className="h-9 w-44" />
  if (error) {
    return (
      <button type="button" onClick={reload} className="text-sm text-danger-600 underline-offset-2 hover:underline">
        Couldn't load sites — retry
      </button>
    )
  }
  if (!site) return <span className="text-sm text-ink-500">No sites available</span>

  return (
    <label className="relative inline-flex h-9 min-w-0 shrink items-center rounded-md border border-line bg-white pl-8 pr-8 text-sm font-medium text-ink-800 shadow-sm focus-within:ring-2 focus-within:ring-brand-500 hover:border-ink-300">
      <span className="sr-only">Site</span>
      <MapPin className="pointer-events-none absolute left-2.5 h-4 w-4 text-ink-700" aria-hidden />
      <select
        value={site.siteId}
        onChange={(e) => selectSite(e.target.value)}
        className="h-full w-full min-w-0 max-w-[18rem] cursor-pointer appearance-none truncate bg-transparent outline-none"
      >
        {sites.map((s) => (
          <option key={s.siteId} value={s.siteId}>
            {s.name}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2.5 h-4 w-4 text-ink-500" aria-hidden />
    </label>
  )
}
