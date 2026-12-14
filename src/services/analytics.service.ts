import type {
  DemographicsResponse,
  DwellResponse,
  EntryExitRequest,
  EntryExitResponse,
  FootfallResponse,
  OccupancyResponse,
  TimeRangeRequest,
} from '@/types/api'
import { api, toApiError } from './api'

async function post<T>(path: string, body: object, signal?: AbortSignal): Promise<T> {
  try {
    const { data } = await api.post<T>(path, body, { signal })
    return data
  } catch (error) {
    throw toApiError(error)
  }
}

export const analyticsService = {
  footfall: (req: TimeRangeRequest, signal?: AbortSignal) =>
    post<FootfallResponse>('/api/analytics/footfall', req, signal),

  dwell: (req: TimeRangeRequest, signal?: AbortSignal) => post<DwellResponse>('/api/analytics/dwell', req, signal),

  occupancy: async (req: TimeRangeRequest, signal?: AbortSignal) => {
    const data = await post<OccupancyResponse>('/api/analytics/occupancy', req, signal)
    return { ...data, buckets: Array.isArray(data.buckets) ? data.buckets : [] }
  },

  demographics: async (req: TimeRangeRequest, signal?: AbortSignal) => {
    const data = await post<DemographicsResponse>('/api/analytics/demographics', req, signal)
    return { ...data, buckets: Array.isArray(data.buckets) ? data.buckets : [] }
  },

  entryExit: async (req: EntryExitRequest, signal?: AbortSignal) => {
    const data = await post<EntryExitResponse>('/api/analytics/entry-exit', req, signal)
    return { ...data, records: Array.isArray(data.records) ? data.records : [] }
  },
}
