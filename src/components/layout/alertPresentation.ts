import type { BadgeTone } from '@/components/ui/Badge'
import type { AlertSeverity, CrowdAlert } from '@/types/realtime'

export const severityTone: Record<AlertSeverity, BadgeTone> = {
  high: 'danger',
  medium: 'warning',
  low: 'info',
  unknown: 'neutral',
}

export const severityBar: Record<AlertSeverity, string> = {
  high: 'bg-danger-500',
  medium: 'bg-warning-500',
  low: 'bg-info-700',
  unknown: 'bg-ink-300',
}

export const severityLabel: Record<AlertSeverity, string> = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
  unknown: 'Info',
}

export function alertTitle(a: CrowdAlert): string {
  const verb = a.action === 'entry' ? 'Entry' : a.action === 'exit' ? 'Exit' : 'Activity'
  return a.personName ? `${verb}: ${a.personName}` : `${verb} detected`
}

export function alertLocation(a: CrowdAlert, siteNames: ReadonlyMap<string, string>): string {
  const site = a.siteName ?? (a.siteId ? siteNames.get(a.siteId) : undefined)
  return [a.zoneName ?? a.zoneId, site].filter(Boolean).join(' · ') || 'Unknown location'
}
