/**
 * Centralised runtime configuration. Every URL the app talks to is derived
 * from here — components never reference hosts directly.
 */
function readUrl(value: string | undefined, name: string): string {
  const trimmed = value?.trim().replace(/\/+$/, '')
  if (!trimmed) {
    throw new Error(`Missing required environment variable ${name}. See .env.example.`)
  }
  return trimmed
}

const apiBaseUrl = readUrl(import.meta.env.VITE_API_BASE_URL, 'VITE_API_BASE_URL')

export const env = {
  apiBaseUrl,
  socketUrl: import.meta.env.VITE_SOCKET_URL?.trim().replace(/\/+$/, '') || apiBaseUrl,
} as const
