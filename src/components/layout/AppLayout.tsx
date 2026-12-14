import { useCallback, useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import { Menu } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { SiteProvider } from '@/context/SiteContext'
import { RealtimeProvider } from '@/context/RealtimeContext'
import { Sidebar } from './Sidebar'
import { SiteSelector } from './SiteSelector'
import { NotificationBell } from './NotificationBell'
import { ConnectionPill } from './ConnectionPill'
import { UserMenu } from './UserMenu'
import { AlertToasts } from './AlertToasts'

const COLLAPSE_KEY = 'ks.sidebarCollapsed'

export function AppLayout() {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSE_KEY) === '1')
  const [mobileOpen, setMobileOpen] = useState(false)

  const toggleCollapsed = useCallback(() => {
    setCollapsed((c) => {
      localStorage.setItem(COLLAPSE_KEY, c ? '0' : '1')
      return !c
    })
  }, [])

  const handleLogout = useCallback(() => {
    logout()
    navigate('/login', { replace: true })
  }, [logout, navigate])

  return (
    <SiteProvider>
      <RealtimeProvider>
        <div className="flex min-h-screen">
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-white focus:px-3 focus:py-2 focus:shadow-pop"
          >
            Skip to content
          </a>
          <Sidebar
            collapsed={collapsed}
            onToggleCollapsed={toggleCollapsed}
            mobileOpen={mobileOpen}
            onCloseMobile={() => setMobileOpen(false)}
            onLogout={handleLogout}
          />
          <div className="flex min-w-0 flex-1 flex-col">
            <header className="sticky top-0 z-20 flex h-16 items-center gap-2 sm:gap-3 border-b border-line bg-white/95 px-4 backdrop-blur sm:px-6">
              <button
                type="button"
                className="-ml-1 shrink-0 rounded-md p-2 text-ink-600 hover:bg-surface-muted lg:hidden"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation"
                aria-controls="app-sidebar"
                aria-expanded={mobileOpen}
              >
                <Menu className="h-5 w-5" />
              </button>
              <span className="hidden text-[15px] font-semibold text-ink-900 md:inline">Crowd Solutions</span>
              <span className="hidden h-6 w-px bg-line md:inline-block" aria-hidden />
              <SiteSelector />
              <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-3">
                <ConnectionPill />
                <NotificationBell />
                <UserMenu onLogout={handleLogout} />
              </div>
            </header>
            <main id="main" className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
              <Outlet />
            </main>
          </div>
        </div>
        <AlertToasts />
      </RealtimeProvider>
    </SiteProvider>
  )
}
