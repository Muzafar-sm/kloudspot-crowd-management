export type ConnectionStatus = 'idle' | 'connecting' | 'connected' | 'reconnecting' | 'disconnected' | 'error'

export type AlertAction = 'entry' | 'exit' | 'unknown'
export type AlertSeverity = 'high' | 'medium' | 'low' | 'unknown'

/** Normalised `alert` event — see services/realtime.normalize.ts. */
export interface CrowdAlert {
  id: string
  action: AlertAction
  severity: AlertSeverity
  siteId: string | null
  siteName: string | null
  zoneId: string | null
  zoneName: string | null
  personName: string | null
  receivedAt: number
  eventTime: number | null
}

/** Normalised `live_occupancy` event. */
export interface LiveOccupancyUpdate {
  siteId: string | null
  zoneId: string | null
  count: number
  eventTime: number | null
  receivedAt: number
}
