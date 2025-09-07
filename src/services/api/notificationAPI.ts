import type { NotificationResponse, NotificationUpdateResponse } from '../../types/api'
import { apiWithAuth } from './config'

export const notificationAPI = {
  getNotifications: async (): Promise<NotificationResponse> => {
    return apiWithAuth<NotificationResponse>('GET', '/api/notifications')
  },

  markAsRead: async (notificationId: string): Promise<NotificationUpdateResponse> => {
    return apiWithAuth<NotificationUpdateResponse>(
      'PUT',
      `/api/notifications/${notificationId}/read`,
    )
  },

  markAllAsRead: async (): Promise<NotificationUpdateResponse> => {
    return apiWithAuth<NotificationUpdateResponse>('PUT', '/api/notifications/read-all')
  },
}
