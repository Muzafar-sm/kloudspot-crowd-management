import { io, type Socket } from 'socket.io-client'
import { env } from '@/config/env'
import type { ConnectionStatus } from '@/types/realtime'

/**
 * Thin wrapper around one Socket.IO connection.
 *
 * Verified against staging: the server is Socket.IO v4 on the API host with
 * the default `/socket.io` path, and it rejects handshakes without a token
 * ("Authentication error"). The JWT is accepted via the `auth.token` field.
 */
export const SOCKET_EVENTS = {
  alert: 'alert',
  liveOccupancy: 'live_occupancy',
} as const

type StatusListener = (status: ConnectionStatus, detail?: string) => void

export interface RealtimeConnection {
  socket: Socket
  dispose: () => void
}

export function createRealtimeConnection(
  token: string,
  onStatus: StatusListener,
  onAuthFailure: () => void,
): RealtimeConnection {
  const socket = io(env.socketUrl, {
    auth: { token },
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1_000,
    reconnectionDelayMax: 15_000,
    timeout: 20_000,
    autoConnect: false,
  })

  const handleConnect = () => onStatus('connected')
  const handleDisconnect = (reason: Socket.DisconnectReason) => {
    if (reason === 'io client disconnect') onStatus('disconnected')
    else onStatus('reconnecting', reason)
  }
  const handleConnectError = (err: Error) => {
    if (/auth/i.test(err.message)) {
      // Expired or rejected token: retrying with the same token cannot succeed.
      socket.disconnect()
      onStatus('error', 'Authentication rejected by realtime server')
      onAuthFailure()
      return
    }
    onStatus(socket.active ? 'reconnecting' : 'error', err.message)
  }
  const handleReconnectAttempt = () => onStatus('reconnecting')

  socket.on('connect', handleConnect)
  socket.on('disconnect', handleDisconnect)
  socket.on('connect_error', handleConnectError)
  socket.io.on('reconnect_attempt', handleReconnectAttempt)

  onStatus('connecting')
  socket.connect()

  return {
    socket,
    dispose: () => {
      socket.off('connect', handleConnect)
      socket.off('disconnect', handleDisconnect)
      socket.off('connect_error', handleConnectError)
      socket.io.off('reconnect_attempt', handleReconnectAttempt)
      socket.removeAllListeners()
      socket.disconnect()
    },
  }
}
