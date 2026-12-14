import { useConnectionStatus } from '@/context/RealtimeContext'
import { cn } from '@/lib/cn'
import type { ConnectionStatus } from '@/types/realtime'

const META: Record<ConnectionStatus, { label: string; dot: string; text: string }> = {
  idle: { label: 'Offline', dot: 'bg-ink-300', text: 'text-ink-500' },
  connecting: { label: 'Connecting', dot: 'bg-warning-500 animate-pulse', text: 'text-ink-600' },
  connected: { label: 'Live', dot: 'bg-success-500', text: 'text-success-700' },
  reconnecting: { label: 'Reconnecting', dot: 'bg-warning-500 animate-pulse', text: 'text-warning-700' },
  disconnected: { label: 'Disconnected', dot: 'bg-ink-400', text: 'text-ink-500' },
  error: { label: 'Live feed error', dot: 'bg-danger-500', text: 'text-danger-700' },
}

export function ConnectionPill() {
  const { status, detail } = useConnectionStatus()
  const meta = META[status]
  return (
    <span
      role="status"
      title={detail ?? `Realtime connection: ${meta.label}`}
      className={cn(
        'inline-flex h-7 items-center gap-1.5 rounded-full border border-line bg-white px-2.5 text-xs font-medium',
        meta.text,
      )}
    >
      <span className={cn('h-2 w-2 rounded-full', meta.dot)} aria-hidden />
      <span className="hidden sm:inline">{meta.label}</span>
      <span className="sr-only sm:hidden">{meta.label}</span>
    </span>
  )
}
