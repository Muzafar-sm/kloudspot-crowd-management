import type { LoginRequest, LoginResponse } from '@/types/api'
import { api, toApiError } from './api'

export async function login(credentials: LoginRequest): Promise<string> {
  try {
    const { data } = await api.post<LoginResponse>('/api/auth/login', credentials)
    if (!data || typeof data.token !== 'string' || data.token.length === 0) {
      throw new Error('Unexpected login response from server')
    }
    return data.token
  } catch (error) {
    throw toApiError(error)
  }
}
