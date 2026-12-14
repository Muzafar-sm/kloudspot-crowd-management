import { useRef } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import { useSite } from '@/context/SiteContext'
import { addDays } from '@/lib/time'
import { formatIsoDay } from '@/lib/format'
import { cn } from '@/lib/cn'

/** Day selector in the site's timezone. Future days are disabled. */
export function DayPicker() {
  const { day, setDay, today, isToday, site } = useSite()
  const inputRef = useRef<HTMLInputElement>(null)

  const open = () => {
    const el = inputRef.current
    if (!el) return
    try {
      el.showPicker()
    } catch {
      el.focus()
    }
  }

  const stepBtn =
    'grid h-9 w-8 place-items-center text-ink-500 hover:bg-surface-muted hover:text-ink-800 disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500'

  return (
    <div className="inline-flex items-stretch overflow-hidden rounded-md border border-line bg-white shadow-sm">
      <button type="button" className={stepBtn} onClick={() => setDay(addDays(day, -1))} aria-label="Previous day">
        <ChevronLeft className="h-4 w-4" />
      </button>
      <div className="relative border-x border-line">
        <button
          type="button"
          onClick={open}
          className="flex h-9 min-w-[8.5rem] items-center justify-center gap-2 px-3 text-sm font-medium text-ink-800 hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          aria-label={`Selected day ${isToday ? 'today' : formatIsoDay(day)}. Change day`}
        >
          <CalendarDays className="h-4 w-4 text-ink-500" aria-hidden />
          {isToday ? 'Today' : formatIsoDay(day)}
        </button>
        <input
          ref={inputRef}
          type="date"
          value={day}
          max={today}
          tabIndex={-1}
          aria-hidden
          onChange={(e) => e.target.value && setDay(e.target.value)}
          className="pointer-events-none absolute inset-0 opacity-0"
        />
      </div>
      <button
        type="button"
        className={cn(stepBtn)}
        onClick={() => setDay(addDays(day, 1))}
        disabled={isToday}
        aria-label="Next day"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
      {!isToday && (
        <button
          type="button"
          onClick={() => setDay(today)}
          className="border-l border-line px-3 text-xs font-medium text-brand-700 hover:bg-brand-50"
        >
          Today
        </button>
      )}
      <span className="sr-only">Times shown in {site?.timezone ?? 'site'} time</span>
    </div>
  )
}
