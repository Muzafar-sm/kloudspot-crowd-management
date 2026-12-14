import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/cn'
import { pageItems } from '@/lib/pagination'

interface Props {
  page: number
  totalPages: number
  onChange: (page: number) => void
  disabled?: boolean
}

export function Pagination({ page, totalPages, onChange, disabled }: Props) {
  const btn =
    'grid h-8 min-w-8 place-items-center rounded-md px-2 text-sm tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:pointer-events-none disabled:opacity-40'
  return (
    <nav aria-label="Pagination" className="flex items-center gap-1">
      <button
        type="button"
        className={cn(btn, 'text-ink-600 hover:bg-surface-muted')}
        onClick={() => onChange(page - 1)}
        disabled={disabled || page <= 1}
        aria-label="Previous page"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      {pageItems(page, totalPages).map((item, i) =>
        item === 'gap' ? (
          <span key={`gap-${i}`} className="px-1 text-ink-400" aria-hidden>
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            onClick={() => onChange(item)}
            disabled={disabled}
            aria-current={item === page ? 'page' : undefined}
            aria-label={`Page ${item}`}
            className={cn(
              btn,
              item === page ? 'bg-brand-600 font-semibold text-white' : 'text-ink-700 hover:bg-surface-muted',
            )}
          >
            {item}
          </button>
        ),
      )}
      <button
        type="button"
        className={cn(btn, 'text-ink-600 hover:bg-surface-muted')}
        onClick={() => onChange(page + 1)}
        disabled={disabled || page >= totalPages}
        aria-label="Next page"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  )
}
