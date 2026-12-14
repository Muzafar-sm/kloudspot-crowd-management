import { cn } from '@/lib/cn'

/**
 * Dark-teal backdrop with a faint line network, echoing the sidebar artwork
 * in the Figma prototype. Pure SVG — no image assets to load.
 */
export function Backdrop({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}>
      <div className="absolute inset-0 bg-[radial-gradient(120%_70%_at_20%_35%,#13706a_0%,#0d4643_45%,#14201f_100%)]" />
      <svg className="absolute inset-0 h-full w-full opacity-[0.14]" preserveAspectRatio="none" viewBox="0 0 400 800">
        <g stroke="#9fe3dc" strokeWidth="0.6" fill="none">
          <path d="M-20 120 L140 260 L60 420 L220 560 L120 820" />
          <path d="M140 260 L330 180 L420 300" />
          <path d="M60 420 L300 380 L420 520" />
          <path d="M220 560 L380 700" />
          <path d="M300 380 L330 180" />
          <path d="M-20 620 L220 560 L300 380" />
          <path d="M140 260 L60 -20" />
          <path d="M330 180 L260 -20" />
        </g>
      </svg>
    </div>
  )
}
