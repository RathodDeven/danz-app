import type { DanceBondResponse, SingleDanceBondResponse } from '../../types/api'
import { apiWithAuth } from './config'

export const danceBondAPI = {
  getBonds: async (): Promise<DanceBondResponse> => {
    return apiWithAuth<DanceBondResponse>('GET', '/api/dance-bonds')
  },

  createBond: async (partnerId: string): Promise<SingleDanceBondResponse> => {
    return apiWithAuth<SingleDanceBondResponse>('POST', '/api/dance-bonds', { partnerId })
  },

  updateBondProgress: async (
    bondId: string,
    sessionId: string,
  ): Promise<SingleDanceBondResponse> => {
    return apiWithAuth<SingleDanceBondResponse>('PUT', `/api/dance-bonds/${bondId}/progress`, {
      sessionId,
    })
  },

  removeBond: async (bondId: string): Promise<{ success: boolean }> => {
    return apiWithAuth<{ success: boolean }>('DELETE', `/api/dance-bonds/${bondId}`)
  },
}
