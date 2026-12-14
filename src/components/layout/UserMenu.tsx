import { useCallback, useRef, useState } from 'react'
import { LogOut } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useDismiss } from '@/hooks/useDismiss'
import { initials } from '@/lib/format'

export function UserMenu({ onLogout }: { onLogout: () => void }) {
  const { session } = useAuth()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const close = useCallback(() => setOpen(false), [])
  useDismiss(ref, open, close)
  if (!session) return null
  const name = session.user.name ?? session.user.email

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        className="grid h-9 w-9 place-items-center rounded-full bg-brand-600 text-xs font-semibold text-white ring-2 ring-white hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-brand-500"
      >
        {initials(name)}
      </button>
      {open && (
        <div role="menu" className="absolute right-0 z-50 mt-2 w-60 animate-fade-in rounded-lg border border-line bg-white p-1 shadow-pop">
          <div className="px-3 py-2.5">
            <p className="truncate text-sm font-medium text-ink-900">{name}</p>
            <p className="truncate text-xs text-ink-500">{session.user.email}</p>
          </div>
          <div className="my-1 h-px bg-line" />
          <button
            type="button"
            role="menuitem"
            onClick={onLogout}
            className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-ink-700 hover:bg-surface-muted"
          >
            <LogOut className="h-4 w-4" aria-hidden /> Sign out
          </button>
        </div>
      )}
    </div>
  )
}
