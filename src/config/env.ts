/**
 * Centralised runtime configuration. Every URL the app talks to is derived
 * from here — components never reference hosts directly.
 *
 * A missing variable does not throw at import time (that would leave a blank
 * page); instead `configError` is set and main.tsx renders an explanation.
 */
function clean(value: string | undefined): string {
  return value?.trim().replace(/\/+$/, '') ?? ''
}

function isHttpUrl(value: string): boolean {
  try {
    const u = new URL(value)
    return u.protocol === 'https:' || u.protocol === 'http:'
  } catch {
    return false
  }
}

const apiBaseUrl = clean(import.meta.env.VITE_API_BASE_URL)
const socketUrl = clean(import.meta.env.VITE_SOCKET_URL) || apiBaseUrl

function validate(): string | null {
  if (!apiBaseUrl) return 'VITE_API_BASE_URL is not set.'
  if (!isHttpUrl(apiBaseUrl)) return `VITE_API_BASE_URL is not a valid URL: "${apiBaseUrl}".`
  if (!isHttpUrl(socketUrl)) return `VITE_SOCKET_URL is not a valid URL: "${socketUrl}".`
  return null
}

export const configError: string | null = validate()

export const env = { apiBaseUrl, socketUrl } as const
