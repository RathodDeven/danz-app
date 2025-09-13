import { usePrivy } from '@privy-io/expo'
import { type UseMutationOptions, useMutation } from '@tanstack/react-query'
import * as ImageManipulator from 'expo-image-manipulator'
import * as ImagePicker from 'expo-image-picker'
import Toast from 'react-native-toast-message'
import { API_BASE_URL } from '../../config/api'
import { api } from '../../providers/QueryProvider'

// Types
export interface UploadUrlResponse {
  url: string
  fields: Record<string, string>
}

export interface UploadOptions {
  type: 'avatar' | 'cover' | 'event' | 'feed'
  compress?: boolean
  maxWidth?: number
  maxHeight?: number
}

// Helper function to compress image
const compressImage = async (uri: string, maxWidth = 1920, maxHeight = 1080): Promise<string> => {
  try {
    const manipulatedImage = await ImageManipulator.manipulateAsync(
      uri,
      [{ resize: { width: maxWidth, height: maxHeight } }],
      { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG },
    )
    return manipulatedImage.uri
  } catch (error) {
    console.error('Image compression failed:', error)
    return uri // Return original if compression fails
  }
}

// Mutation Hooks

// Get upload URL from backend
export const useGetUploadUrl = (
  options?: UseMutationOptions<UploadUrlResponse, Error, { type: string; filename: string }>,
) => {
  return useMutation({
    mutationFn: ({ type, filename }) =>
      api.post<UploadUrlResponse>('/api/upload/url', { type, filename }),
    onError: (error: any) => {
      Toast.show({
        type: 'error',
        text1: 'Upload Failed',
        text2: error.message || 'Could not get upload URL',
      })
    },
    ...options,
  })
}

// Upload file to S3/Supabase Storage
export const useUploadFile = (
  options?: UseMutationOptions<
    string,
    Error,
    { file: any; url: string; fields?: Record<string, string> }
  >,
) => {
  return useMutation({
    mutationFn: async ({ file, url, fields }) => {
      const formData = new FormData()

      // Add fields if provided (for S3 presigned POST)
      if (fields) {
        Object.entries(fields).forEach(([key, value]) => {
          formData.append(key, value)
        })
      }

      // Add the file
      formData.append('file', file)

      const response = await fetch(url, {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        throw new Error('Upload failed')
      }

      // Return the public URL of the uploaded file
      // This would be constructed based on your storage setup
      return url.split('?')[0] // Remove query params to get public URL
    },
    onSuccess: () => {
      Toast.show({
        type: 'success',
        text1: 'Upload Complete',
        text2: 'File uploaded successfully',
      })
    },
    onError: (error: any) => {
      Toast.show({
        type: 'error',
        text1: 'Upload Failed',
        text2: error.message || 'Could not upload file',
      })
    },
    ...options,
  })
}

// Complete image upload flow (pick, compress, upload)
export const useImageUpload = (
  uploadOptions: UploadOptions,
  mutationOptions?: UseMutationOptions<string, Error, void>,
) => {
  const getUploadUrl = useGetUploadUrl()
  const uploadFile = useUploadFile()

  return useMutation({
    mutationFn: async () => {
      // 1. Pick image from library
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync()

      if (!permissionResult.granted) {
        throw new Error('Permission to access camera roll is required')
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: uploadOptions.type === 'avatar',
        aspect: uploadOptions.type === 'avatar' ? [1, 1] : undefined,
        quality: 1,
      })

      if (result.canceled) {
        throw new Error('Image selection cancelled')
      }

      const imageUri = result.assets[0].uri

      // 2. Compress image if needed
      let finalUri = imageUri
      if (uploadOptions.compress !== false) {
        finalUri = await compressImage(imageUri, uploadOptions.maxWidth, uploadOptions.maxHeight)
      }

      // 3. Get upload URL from backend
      const filename = `${uploadOptions.type}_${Date.now()}.jpg`
      const { url, fields } = await getUploadUrl.mutateAsync({
        type: uploadOptions.type,
        filename,
      })

      // 4. Create file object for upload
      const file = {
        uri: finalUri,
        type: 'image/jpeg',
        name: filename,
      }

      // 5. Upload to storage
      const publicUrl = await uploadFile.mutateAsync({ file, url, fields })

      return publicUrl
    },
    onError: (error: any) => {
      if (error.message !== 'Image selection cancelled') {
        Toast.show({
          type: 'error',
          text1: 'Upload Failed',
          text2: error.message || 'Could not upload image',
        })
      }
    },
    ...mutationOptions,
  })
}

// Upload avatar with profile update
export const useUploadAvatar = (options?: UseMutationOptions<{ user: any }, Error, void>) => {
  const imageUpload = useImageUpload({
    type: 'avatar',
    compress: true,
    maxWidth: 500,
    maxHeight: 500,
  })

  return useMutation({
    mutationFn: async () => {
      // Upload image and get URL
      const avatarUrl = await imageUpload.mutateAsync()

      // Update user profile with new avatar URL
      const response = await api.put<{ user: any }>('/api/users/profile', {
        avatar_url: avatarUrl,
      })

      return response
    },
    onSuccess: () => {
      Toast.show({
        type: 'success',
        text1: 'Avatar Updated',
        text2: 'Your profile picture has been updated',
      })
    },
    onError: (error: any) => {
      Toast.show({
        type: 'error',
        text1: 'Update Failed',
        text2: error.message || 'Could not update avatar',
      })
    },
    ...options,
  })
}

// Upload cover image with profile update
export const useUploadCoverImage = (options?: UseMutationOptions<{ user: any }, Error, void>) => {
  const imageUpload = useImageUpload({
    type: 'cover',
    compress: true,
    maxWidth: 1920,
    maxHeight: 1080,
  })

  return useMutation({
    mutationFn: async () => {
      // Upload image and get URL
      const coverUrl = await imageUpload.mutateAsync()

      // Update user profile with new cover URL
      const response = await api.put<{ user: any }>('/api/users/profile', {
        cover_image_url: coverUrl,
      })

      return response
    },
    onSuccess: () => {
      Toast.show({
        type: 'success',
        text1: 'Cover Image Updated',
        text2: 'Your cover image has been updated',
      })
    },
    onError: (error: any) => {
      Toast.show({
        type: 'error',
        text1: 'Update Failed',
        text2: error.message || 'Could not update cover image',
      })
    },
    ...options,
  })
}

// Direct image upload hook (for use in EditEventScreen, ProfileForm, etc.)
export const useUploadImage = (
  options?: UseMutationOptions<
    { url: string },
    Error,
    { file: any; type: 'avatar' | 'cover' | 'post' | 'event' }
  >,
) => {
  const { getAccessToken } = usePrivy()

  return useMutation({
    mutationFn: async ({ file, type }) => {
      // Get auth token
      const token = await getAccessToken()

      if (!token) {
        throw new Error('Not authenticated')
      }

      // Create FormData
      const formData = new FormData()

      // React Native FormData requires specific format with proper MIME type
      const fileToUpload = {
        uri: file.uri,
        type: file.type === 'image' ? 'image/jpeg' : (file.type || 'image/jpeg'),
        name: file.name || `${type}-image-${Date.now()}.jpg`,
      }

      // Log for debugging
      console.log('Uploading file:', {
        name: fileToUpload.name,
        type: fileToUpload.type,
        uri: `${fileToUpload.uri.substring(0, 50)}...`,
        apiUrl: `${API_BASE_URL}/api/upload/image?type=${type}`
      })

      // Append file to FormData (React Native specific)
      // Backend expects field name 'image'
      formData.append('image', fileToUpload as any)

      // Use XMLHttpRequest for better React Native compatibility
      return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest()

        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              const response = JSON.parse(xhr.responseText)
              console.log('Upload successful:', response)
              resolve(response)
            } catch (e) {
              console.error('Failed to parse upload response:', e)
              reject(new Error('Invalid response from server'))
            }
          } else {
            console.error('Upload failed:', xhr.status, xhr.responseText)
            reject(new Error(xhr.responseText || `Upload failed with status ${xhr.status}`))
          }
        }

        xhr.onerror = () => {
          console.error('Network error during upload')
          reject(new Error('Network error: Could not connect to server'))
        }

        xhr.ontimeout = () => {
          reject(new Error('Upload timeout'))
        }

        xhr.open('POST', `${API_BASE_URL}/api/upload/image?type=${type}`)
        xhr.setRequestHeader('Authorization', `Bearer ${token}`)
        xhr.timeout = 60000 // 60 second timeout

        console.log('Sending upload request via XMLHttpRequest...')
        xhr.send(formData)
      })
    },
    onError: (error: any) => {
      console.error('Upload error:', error)
      Toast.show({
        type: 'error',
        text1: 'Upload Failed',
        text2: error.message || 'Could not upload image',
      })
    },
    ...options,
  })
}
