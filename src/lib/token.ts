import type { TokenClaims } from '@/types/api'

/**
 * The backend issues a bearer JWT in the response body and sets no cookies,
 * so the token has to live client-side. It is kept in localStorage so the
 * session survives refreshes and new tabs, and is discarded as soon as it
 * expires. Trade-off: any XSS could read it — mitigated by never rendering
 * untrusted HTML, never logging it, and its 1-hour lifetime.
 */
const STORAGE_KEY = 'ks.auth.token'

function isClaims(value: unknown): value is TokenClaims {
  if (typeof value !== 'object' || value === null) return false
  const v = value as Record<string, unknown>
  return typeof v.exp === 'number' && typeof v.email === 'string'
}

/** Decodes (does not verify) the JWT payload for display and expiry checks. */
export function decodeToken(token: string): TokenClaims | null {
  const part = token.split('.')[1]
  if (!part) return null
  try {
    const base64 = part.replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4)
    const json = decodeURIComponent(
      Array.from(atob(padded), (c) => '%' + c.charCodeAt(0).toString(16).padStart(2, '0')).join(''),
    )
    const parsed: unknown = JSON.parse(json)
    return isClaims(parsed) ? parsed : null
  } catch {
    return null
  }
}

export function isExpired(claims: TokenClaims, skewMs = 10_000): boolean {
  return claims.exp * 1000 - skewMs <= Date.now()
}

export const tokenStorage = {
  get(): string | null {
    try {
      return localStorage.getItem(STORAGE_KEY)
    } catch {
      return null
    }
  },
  set(token: string): void {
    localStorage.setItem(STORAGE_KEY, token)
  },
  clear(): void {
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      /* storage unavailable — nothing to clear */
    }
  },
}
