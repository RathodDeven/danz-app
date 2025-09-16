import { type UseMutationOptions, useMutation } from '@tanstack/react-query'
import * as ImagePicker from 'expo-image-picker'
import Toast from 'react-native-toast-message'
import { api } from '../../providers/QueryProvider'
import { compressImage } from '../../utils/imageUtils'

// Types
export interface PresignedUrlResponse {
  success: boolean
  uploadUrl: string
  fields: Record<string, string>
  key: string
  publicUrl: string
  expires: number
  maxSize: number
}

export interface UploadOptions {
  type: 'avatar' | 'cover' | 'event' | 'post' | 'general'
  compress?: boolean
}


// Main upload hook - gets presigned URL and uploads directly to S3
export const useUploadImage = (
  options?: UseMutationOptions<
    { url: string },
    Error,
    { file: any; type: 'avatar' | 'cover' | 'event' | 'post' | 'general' }
  >,
) => {
  return useMutation({
    mutationFn: async ({ file, type }) => {
      // Prepare file metadata
      const filename = file.name || `${type}-image-${Date.now()}.jpg`
      const contentType = file.type === 'image' ? 'image/jpeg' : (file.type || 'image/jpeg')

      // 1. Get presigned URL from backend
      const presignedData = await api.post<PresignedUrlResponse>('/api/upload/presigned-url', {
        filename,
        contentType,
        uploadType: type,
      })

      // 2. Create proper file blob for upload
      let fileToUpload: any

      // For React Native, we need to properly format the file
      if (file.uri) {
        // React Native file object format for FormData
        fileToUpload = {
          uri: file.uri,
          type: contentType,
          name: filename,
        }
      } else if (file instanceof Blob) {
        fileToUpload = file
      } else {
        throw new Error('Invalid file format')
      }

      // 3. Upload directly to S3
      const formData = new FormData()

      // Add all fields FIRST (order matters for S3)
      Object.entries(presignedData.fields).forEach(([key, value]) => {
        formData.append(key, value as string)
      })

      // Add the file LAST (S3 requirement)
      formData.append('file', fileToUpload as any)

      // Debug logging
      console.log('Upload Details:', {
        uploadUrl: presignedData.uploadUrl,
        fields: presignedData.fields,
        fileType: contentType,
        fileName: filename,
        publicUrl: presignedData.publicUrl,
      })

      const uploadResponse = await fetch(presignedData.uploadUrl, {
        method: 'POST',
        body: formData,
      })

      if (!uploadResponse.ok) {
        const errorText = await uploadResponse.text()
        console.error('S3 upload failed:', errorText)
        throw new Error('Upload to storage failed')
      }

      // Return the public URL immediately available
      return { url: presignedData.publicUrl }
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

// Complete image upload flow with image picker
export const useImageUpload = (
  uploadOptions: UploadOptions,
  mutationOptions?: UseMutationOptions<string, Error, void>,
) => {
  const uploadImage = useUploadImage()

  return useMutation({
    mutationFn: async () => {
      // 1. Pick image from library
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync()

      if (!permissionResult.granted) {
        throw new Error('Permission to access camera roll is required')
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: uploadOptions.type === 'avatar',
        aspect: uploadOptions.type === 'avatar' ? [1, 1] : undefined,
        quality: 1,
      })

      if (result.canceled) {
        throw new Error('Image selection cancelled')
      }

      const imageAsset = result.assets[0]
      let imageUri = imageAsset.uri

      // 2. Compress image if needed
      if (uploadOptions.compress !== false) {
        const compressed = await compressImage(imageAsset, uploadOptions.type)
        imageUri = compressed.uri
      }

      // 3. Upload and get URL
      const uploadResult = await uploadImage.mutateAsync({
        file: {
          uri: imageUri,
          name: imageAsset.fileName || `${uploadOptions.type}_${Date.now()}.jpg`,
          type: 'image/jpeg',
        },
        type: uploadOptions.type,
      })

      return uploadResult.url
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
    type: 'cover',  // Using 'cover' type for cover images
    compress: true,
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