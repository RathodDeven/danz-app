import type { LoginResponse, LogoutResponse, VerifyTokenResponse } from '../../types/api'
import { api } from './config'

export const authAPI = {
  login: async (token: string): Promise<LoginResponse> => {
    const response = await api.post<LoginResponse>(
      '/api/auth/login',
      {},
      {
        headers: { Authorization: `Bearer ${token}` },
      },
    )
    return response.data
  },

  verifyToken: async (token: string): Promise<VerifyTokenResponse> => {
    const response = await api.post<VerifyTokenResponse>(
      '/api/auth/verify',
      {},
      {
        headers: { Authorization: `Bearer ${token}` },
      },
    )
    return response.data
  },

  logout: async (): Promise<LogoutResponse> => {
    const response = await api.post<LogoutResponse>('/api/auth/logout')
    return response.data
  },
}
