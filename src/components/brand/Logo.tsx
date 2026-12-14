import { cn } from '@/lib/cn'

/** Kloudspot wordmark (pin + signal mark), rendered as inline SVG. */
export function Logo({ className, showText = true }: { className?: string; showText?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-2 text-white', className)}>
      <svg viewBox="0 0 32 32" className="h-7 w-7 shrink-0" aria-hidden>
        <path
          d="M16 2C9.4 2 4 7.2 4 13.7c0 8.3 10.3 15.6 11 16.1.6.3 1.4.3 2 0 .7-.5 11-7.8 11-16.1C28 7.2 22.6 2 16 2Z"
          fill="currentColor"
        />
        <circle cx="13.5" cy="16" r="2" fill="#0f6b65" />
        <path d="M13.5 11.5a4.5 4.5 0 0 1 4.5 4.5" stroke="#0f6b65" strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M13.5 7.5a8.5 8.5 0 0 1 8.5 8.5" stroke="#0f6b65" strokeWidth="2" fill="none" strokeLinecap="round" />
      </svg>
      {showText && <span className="text-[19px] font-semibold tracking-tight">kloudspot</span>}
    </span>
  )
}
