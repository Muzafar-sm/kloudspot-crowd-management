import type { Site } from '@/types/api'
import { api, toApiError } from './api'

export async function getSites(signal?: AbortSignal): Promise<Site[]> {
  try {
    const { data } = await api.get<Site[]>('/api/sites', { signal })
    return Array.isArray(data) ? data : []
  } catch (error) {
    throw toApiError(error)
  }
}
