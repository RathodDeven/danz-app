import type { AchievementResponse } from '../../types/api'
import { apiWithAuth } from './config'

export const achievementAPI = {
  getAchievements: async (): Promise<AchievementResponse> => {
    return apiWithAuth<AchievementResponse>('GET', '/api/achievements')
  },

  getUserAchievements: async (): Promise<AchievementResponse> => {
    return apiWithAuth<AchievementResponse>('GET', '/api/achievements/user')
  },

  unlockAchievement: async (achievementId: string): Promise<AchievementResponse> => {
    return apiWithAuth<AchievementResponse>('POST', `/api/achievements/${achievementId}/unlock`)
  },
}
