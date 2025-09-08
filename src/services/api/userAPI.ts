import type {
  CheckUsernameResponse,
  DeleteAccountResponse,
  GetProfileResponse,
  GetUserByUsernameResponse,
  UpdateProfileResponse,
} from '../../types/api'
import { apiWithAuth } from './config'

export const userAPI = {
  getProfile: async (): Promise<GetProfileResponse> => {
    return apiWithAuth<GetProfileResponse>('GET', '/api/users/profile')
  },

  updateProfile: async (data: {
    username?: string
    display_name?: string
    bio?: string
    avatar_url?: string
    cover_image_url?: string
    location?: string
    city?: string
    website?: string
    instagram?: string
    tiktok?: string
    youtube?: string
    twitter?: string
    dance_styles?: string[]
    skill_level?: string
    age?: number
    pronouns?: string
  }): Promise<UpdateProfileResponse> => {
    return apiWithAuth<UpdateProfileResponse>('PUT', '/api/users/profile', data)
  },

  deleteAccount: async (): Promise<DeleteAccountResponse> => {
    return apiWithAuth<DeleteAccountResponse>('DELETE', '/api/users/account')
  },

  checkUsername: async (username: string): Promise<CheckUsernameResponse> => {
    return apiWithAuth<CheckUsernameResponse>('GET', `/api/users/username/${username}/check`)
  },

  getUserByUsername: async (username: string): Promise<GetUserByUsernameResponse> => {
    return apiWithAuth<GetUserByUsernameResponse>('GET', `/api/users/username/${username}`)
  },

  getUserById: async (id: string): Promise<{ user: any }> => {
    return apiWithAuth<{ user: any }>('GET', `/api/users/${id}`)
  },
}
