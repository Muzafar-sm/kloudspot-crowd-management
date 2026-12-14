import axios, { AxiosError } from 'axios'
import { env } from '@/config/env'
import { tokenStorage } from '@/lib/token'
import type { ApiErrorBody } from '@/types/api'

/** Single configured client — all REST traffic goes through here. */
export const api = axios.create({
  baseURL: env.apiBaseUrl,
  // Analytics endpoints aggregate raw datasets server-side; on staging a
  // single call can take 20-30s. The upstream gateway gives up at ~90s, so
  // the client waits slightly less than that before reporting a timeout.
  timeout: 85_000,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = tokenStorage.get()
  if (token) config.headers.set('Authorization', `Bearer ${token}`)
  return config
})

type UnauthorizedListener = () => void
const unauthorizedListeners = new Set<UnauthorizedListener>()

/** Lets the auth layer react to 401s without the client importing React. */
export function onUnauthorized(listener: UnauthorizedListener): () => void {
  unauthorizedListeners.add(listener)
  return () => unauthorizedListeners.delete(listener)
}

api.interceptors.response.use(undefined, (error: unknown) => {
  if (
    error instanceof AxiosError &&
    error.response?.status === 401 &&
    !error.config?.url?.includes('/api/auth/login')
  ) {
    unauthorizedListeners.forEach((l) => l())
  }
  return Promise.reject(error)
})

export class ApiError extends Error {
  readonly status: number | null
  readonly isCanceled: boolean

  constructor(message: string, status: number | null, isCanceled = false) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.isCanceled = isCanceled
  }
}

/** Converts any thrown value into a user-presentable ApiError. */
export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error
  if (axios.isCancel(error)) return new ApiError('Request canceled', null, true)
  if (error instanceof AxiosError) {
    const status = error.response?.status ?? null
    const body = error.response?.data as ApiErrorBody | undefined
    const serverMessage =
      typeof body === 'object' && body !== null ? (body.errorMessage ?? body.message ?? body.error) : undefined
    if (serverMessage) return new ApiError(serverMessage, status)
    if (error.code === 'ECONNABORTED') return new ApiError('The server took too long to respond. Please try again.', status)
    // No response: offline, CORS-less gateway error (e.g. 502/504), or DNS failure.
    if (!error.response) return new ApiError('The server could not be reached or did not respond in time. Please retry.', null)
    if (status === 401) return new ApiError('Your session has expired. Please sign in again.', status)
    if (status !== null && status >= 500) return new ApiError('The server encountered an error. Please try again.', status)
    return new ApiError(`Request failed (${status ?? 'unknown'})`, status)
  }
  return new ApiError(error instanceof Error ? error.message : 'Unexpected error', null)
}
