import { memo } from 'react'
import { Badge } from '@/components/ui/Badge'
import { Skeleton } from '@/components/ui/Skeleton'
import { formatDate, formatDwell, formatTime, initials } from '@/lib/format'
import { cn } from '@/lib/cn'
import type { EntryExitRecord } from '@/types/api'

interface Props {
  records: EntryExitRecord[]
  timeZone: string
  loading: boolean
  skeletonRows: number
  /** Open sessions read as "Still inside" only for today; otherwise no exit was recorded. */
  isToday: boolean
}

const AVATAR_TONES = ['bg-brand-100 text-brand-800', 'bg-info-50 text-info-700', 'bg-warning-50 text-warning-700', 'bg-success-50 text-success-700']

function avatarTone(id: string): string {
  let h = 0
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0
  return AVATAR_TONES[h % AVATAR_TONES.length] ?? AVATAR_TONES[0]!
}

function genderLabel(g: string | undefined): string {
  if (!g) return '—'
  return g.charAt(0).toUpperCase() + g.slice(1).toLowerCase()
}

const th = 'px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-ink-500'
const td = 'px-4 py-3 text-sm text-ink-700 whitespace-nowrap'

function EntriesTableImpl({ records, timeZone, loading, skeletonRows, isToday }: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] border-collapse">
        <caption className="sr-only">Visitor entry and exit records. Times in {timeZone}.</caption>
        <thead className="bg-surface-muted">
          <tr>
            <th scope="col" className={th}>Visitor Name</th>
            <th scope="col" className={th}>Gender</th>
            <th scope="col" className={th}>Zone</th>
            <th scope="col" className={th}>Entry Time</th>
            <th scope="col" className={th}>Exit Time</th>
            <th scope="col" className={cn(th, 'text-right')}>Dwell Time</th>
          </tr>
        </thead>
        <tbody className={cn('divide-y divide-line', loading && records.length > 0 && 'opacity-50 transition-opacity')}>
          {loading && records.length === 0
            ? Array.from({ length: skeletonRows }, (_, i) => (
                <tr key={i}>
                  <td className={td}>
                    <div className="flex items-center gap-3">
                      <Skeleton className="h-8 w-8 rounded-full" />
                      <Skeleton className="h-4 w-32" />
                    </div>
                  </td>
                  {Array.from({ length: 5 }, (__, j) => (
                    <td key={j} className={td}>
                      <Skeleton className="h-4 w-20" />
                    </td>
                  ))}
                </tr>
              ))
            : records.map((r) => {
                const inside = r.exitUtc === null
                return (
                  <tr key={`${r.personId}-${r.entryUtc}`} className="hover:bg-surface-muted/60">
                    <td className={td}>
                      <div className="flex items-center gap-3">
                        <span
                          className={cn('grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-semibold', avatarTone(r.personId))}
                          aria-hidden
                        >
                          {initials(r.personName)}
                        </span>
                        <span className="font-medium text-ink-900">{r.personName}</span>
                      </div>
                    </td>
                    <td className={td}>{genderLabel(r.gender)}</td>
                    <td className={cn(td, 'max-w-[220px] truncate')} title={r.zoneName}>
                      {r.zoneName}
                    </td>
                    <td className={td}>
                      <time dateTime={new Date(r.entryUtc).toISOString()} title={formatDate(r.entryUtc, timeZone)}>
                        {formatTime(r.entryUtc, timeZone)}
                      </time>
                    </td>
                    <td className={td}>
                      {inside ? (
                        isToday ? (
                          <Badge tone="success">
                            <span className="h-1.5 w-1.5 rounded-full bg-success-500" aria-hidden /> Still inside
                          </Badge>
                        ) : (
                          <Badge tone="neutral">No exit recorded</Badge>
                        )
                      ) : (
                        <time dateTime={new Date(r.exitUtc!).toISOString()} title={formatDate(r.exitUtc!, timeZone)}>
                          {formatTime(r.exitUtc!, timeZone)}
                        </time>
                      )}
                    </td>
                    <td className={cn(td, 'text-right tabular-nums')}>
                      {r.dwellMinutes !== null ? formatDwell(r.dwellMinutes) : <span className="text-ink-400">—</span>}
                    </td>
                  </tr>
                )
              })}
        </tbody>
      </table>
    </div>
  )
}

export const EntriesTable = memo(EntriesTableImpl)
