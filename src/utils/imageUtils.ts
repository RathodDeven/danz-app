import * as ImageManipulator from 'expo-image-manipulator'
import type { ImagePickerAsset } from 'expo-image-picker'

export interface CompressedImage {
  uri: string
  width: number
  height: number
  base64?: string
  fileSize?: number
}

/**
 * Calculate quality based on file size to target ~1MB
 */
const calculateQuality = (fileSize: number): number => {
  const targetSize = 1024 * 1024 // 1MB in bytes
  
  if (fileSize <= targetSize) {
    // If already under 1MB, use moderate compression
    return 0.8
  } else if (fileSize <= targetSize * 2) {
    // 1-2MB: compress to 60%
    return 0.6
  } else if (fileSize <= targetSize * 4) {
    // 2-4MB: compress to 40%
    return 0.4
  } else if (fileSize <= targetSize * 8) {
    // 4-8MB: compress to 30%
    return 0.3
  } else {
    // >8MB: heavy compression
    return 0.2
  }
}

/**
 * Compress image to target size (~1MB)
 */
export const compressImage = async (
  imageAsset: ImagePickerAsset,
  type: 'avatar' | 'cover' = 'avatar'
): Promise<CompressedImage> => {
  try {
    // Get initial file size estimate (width * height * 4 bytes for RGBA)
    const estimatedSize = imageAsset.width * imageAsset.height * 4
    const quality = calculateQuality(estimatedSize)
    
    // Different resize dimensions based on type
    const maxDimensions = type === 'avatar' 
      ? { width: 800, height: 800 }  // Square for avatar
      : { width: 1920, height: 1080 } // 16:9 for cover
    
    // Calculate resize dimensions maintaining aspect ratio
    const aspectRatio = imageAsset.width / imageAsset.height
    let targetWidth = maxDimensions.width
    let targetHeight = maxDimensions.height
    
    if (type === 'avatar') {
      // For avatar, make it square
      targetWidth = Math.min(imageAsset.width, maxDimensions.width)
      targetHeight = targetWidth
    } else {
      // For cover, maintain aspect ratio
      if (aspectRatio > maxDimensions.width / maxDimensions.height) {
        targetWidth = maxDimensions.width
        targetHeight = maxDimensions.width / aspectRatio
      } else {
        targetHeight = maxDimensions.height
        targetWidth = maxDimensions.height * aspectRatio
      }
    }
    
    // Compress and resize the image
    const manipResult = await ImageManipulator.manipulateAsync(
      imageAsset.uri,
      [
        {
          resize: {
            width: targetWidth,
            height: targetHeight,
          },
        },
      ],
      {
        compress: quality,
        format: ImageManipulator.SaveFormat.JPEG,
      }
    )
    
    return {
      uri: manipResult.uri,
      width: manipResult.width,
      height: manipResult.height,
      fileSize: estimatedSize * quality, // Estimated compressed size
    }
  } catch (error) {
    console.error('Image compression error:', error)
    // Return original if compression fails
    return {
      uri: imageAsset.uri,
      width: imageAsset.width,
      height: imageAsset.height,
    }
  }
}

/**
 * Get file size from URI (approximate)
 */
export const getFileSize = async (uri: string): Promise<number> => {
  try {
    const response = await fetch(uri)
    const blob = await response.blob()
    return blob.size
  } catch (error) {
    console.error('Error getting file size:', error)
    return 0
  }
}

/**
 * Format file size for display
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes'
  
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}