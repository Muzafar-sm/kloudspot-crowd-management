import type { ReactNode } from 'react'
import { useSite } from '@/context/SiteContext'
import { ErrorState, EmptyState } from '@/components/ui/States'
import { Skeleton } from '@/components/ui/Skeleton'
import type { Site } from '@/types/api'

/** Renders children only once a site is selected; handles site-list states. */
export function SiteGate({ children }: { children: (site: Site) => ReactNode }) {
  const { site, loading, error, reload } = useSite()
  if (site) return <>{children(site)}</>
  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-36 w-full" />
        <Skeleton className="h-72 w-full" />
      </div>
    )
  }
  if (error) return <ErrorState title="Couldn't load sites" description={error} onRetry={reload} />
  return <EmptyState title="No sites available" description="Your account has no sites assigned." />
}
