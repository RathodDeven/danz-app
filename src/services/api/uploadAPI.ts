import { API_BASE_URL, getPrivyAccessToken } from './config'

export const uploadAPI = {
  uploadImage: async (file: any, type: 'avatar' | 'cover' | 'post' | 'event' = 'avatar') => {
    try {
      const formData = new FormData()
      formData.append('image', {
        uri: file.uri,
        type: file.type || 'image/jpeg',
        name: file.name || `${type}-image.jpg`,
      } as any)

      const getAccessToken = getPrivyAccessToken()
      const headers: HeadersInit = {}

      if (getAccessToken) {
        const token = await getAccessToken()
        if (token) {
          headers.Authorization = `Bearer ${token}`
        }
      }

      const response = await fetch(`${API_BASE_URL}/api/upload/image?type=${type}`, {
        method: 'POST',
        headers,
        body: formData,
      })

      if (!response.ok) {
        throw new Error('Failed to upload image')
      }

      return await response.json()
    } catch (error) {
      console.error('Error uploading image:', error)
      throw error
    }
  },
}
