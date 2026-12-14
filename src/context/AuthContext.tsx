import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { onUnauthorized } from '@/services/api'
import * as authService from '@/services/auth.service'
import { decodeToken, isExpired, tokenStorage } from '@/lib/token'
import type { TokenClaims } from '@/types/api'

interface Session {
  token: string
  user: TokenClaims
}

interface AuthContextValue {
  session: Session | null
  isAuthenticated: boolean
  /** Reason shown on the login screen after a forced sign-out. */
  signOutReason: string | null
  login: (email: string, password: string) => Promise<void>
  logout: (reason?: string) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

function restoreSession(): Session | null {
  const token = tokenStorage.get()
  if (!token) return null
  const user = decodeToken(token)
  if (!user || isExpired(user)) {
    tokenStorage.clear()
    return null
  }
  return { token, user }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(restoreSession)
  const [signOutReason, setSignOutReason] = useState<string | null>(null)

  const logout = useCallback((reason?: string) => {
    tokenStorage.clear()
    setSession(null)
    setSignOutReason(reason ?? null)
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const token = await authService.login({ email, password })
    const user = decodeToken(token)
    if (!user) throw new Error('Received an invalid session token')
    tokenStorage.set(token)
    setSignOutReason(null)
    setSession({ token, user })
  }, [])

  // Any 401 from the API ends the session.
  useEffect(() => onUnauthorized(() => logout('Your session has expired. Please sign in again.')), [logout])

  // Proactively sign out when the JWT expires.
  useEffect(() => {
    if (!session) return
    const ms = session.user.exp * 1000 - Date.now()
    const id = window.setTimeout(
      () => logout('Your session has expired. Please sign in again.'),
      Math.max(0, Math.min(ms, 2 ** 31 - 1)),
    )
    return () => window.clearTimeout(id)
  }, [session, logout])

  // Keep tabs in sync: signing out in one tab signs out the others.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== null && e.key !== 'ks.auth.token') return
      setSession(restoreSession())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({ session, isAuthenticated: session !== null, signOutReason, login, logout }),
    [session, signOutReason, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
