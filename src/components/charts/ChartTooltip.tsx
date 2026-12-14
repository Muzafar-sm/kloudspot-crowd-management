import { formatAverage } from '@/lib/format'

export interface TooltipRow {
  label: string
  value: number
  color: string
}

interface Props {
  title: string
  rows: TooltipRow[]
}

export function ChartTooltipCard({ title, rows }: Props) {
  return (
    <div className="rounded-md border border-line bg-white px-3 py-2 text-xs shadow-pop">
      <p className="mb-1 font-medium text-ink-900">{title}</p>
      {rows.map((r) => (
        <p key={r.label} className="flex items-center gap-2 text-ink-600">
          <span className="h-2 w-2 rounded-full" style={{ background: r.color }} aria-hidden />
          {r.label}
          <span className="ml-auto pl-3 font-semibold tabular-nums text-ink-900">{formatAverage(r.value)}</span>
        </p>
      ))}
    </div>
  )
}
