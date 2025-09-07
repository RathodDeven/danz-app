import type { FeedResponse, PostResponse } from '../../types/api'
import { apiWithAuth } from './config'

export const feedAPI = {
  getFeed: async (limit = 20, offset = 0): Promise<FeedResponse> => {
    return apiWithAuth<FeedResponse>('GET', `/api/feed?limit=${limit}&offset=${offset}`)
  },

  createPost: async (data: {
    content: string
    media_url?: string
    media_type?: 'image' | 'video'
  }): Promise<PostResponse> => {
    return apiWithAuth<PostResponse>('POST', '/api/feed', data)
  },

  likePost: async (postId: string): Promise<PostResponse> => {
    return apiWithAuth<PostResponse>('POST', `/api/feed/${postId}/like`)
  },

  unlikePost: async (postId: string): Promise<PostResponse> => {
    return apiWithAuth<PostResponse>('DELETE', `/api/feed/${postId}/like`)
  },

  addComment: async (postId: string, content: string): Promise<PostResponse> => {
    return apiWithAuth<PostResponse>('POST', `/api/feed/${postId}/comments`, { content })
  },
}
