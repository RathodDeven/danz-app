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
 * More aggressive compression to ensure files stay under 1MB
 */
const calculateQuality = (fileSize: number): number => {
  const targetSize = 1024 * 1024 // 1MB in bytes

  if (fileSize <= targetSize * 0.5) {
    // If under 500KB, light compression
    return 0.7
  } else if (fileSize <= targetSize) {
    // 500KB-1MB: moderate compression
    return 0.5
  } else if (fileSize <= targetSize * 2) {
    // 1-2MB: compress to 40%
    return 0.4
  } else if (fileSize <= targetSize * 4) {
    // 2-4MB: compress to 30%
    return 0.3
  } else if (fileSize <= targetSize * 8) {
    // 4-8MB: compress to 20%
    return 0.2
  } else {
    // >8MB: very heavy compression
    return 0.15
  }
}

/**
 * Compress image to target size (~1MB)
 * Implements multi-pass compression to ensure files stay under 1MB
 */
export const compressImage = async (
  imageAsset: ImagePickerAsset,
  type: 'avatar' | 'cover' = 'avatar',
): Promise<CompressedImage> => {
  try {
    // First, get actual file size if possible
    let actualSize = 0
    try {
      actualSize = await getFileSize(imageAsset.uri)
    } catch {
      // If we can't get actual size, estimate from dimensions
      // Using 3 bytes per pixel for compressed JPEG estimate (not 4 for RGBA)
      actualSize = (imageAsset.width * imageAsset.height * 3) / 4
    }

    // Log the actual/estimated size for debugging
    console.log(`Original image size: ${formatFileSize(actualSize)}`)

    // Different max dimensions based on type
    const maxDimensions =
      type === 'avatar'
        ? { width: 600, height: 600 } // Smaller for avatar to ensure under 1MB
        : { width: 1200, height: 675 } // Smaller for cover to ensure under 1MB

    // Calculate resize dimensions maintaining aspect ratio
    const aspectRatio = imageAsset.width / imageAsset.height
    let targetWidth = maxDimensions.width
    let targetHeight = maxDimensions.height

    if (type === 'avatar') {
      // For avatar, make it square but don't upscale
      targetWidth = Math.min(imageAsset.width, maxDimensions.width)
      targetHeight = targetWidth
    } else {
      // For cover, maintain aspect ratio but don't upscale
      if (imageAsset.width <= maxDimensions.width && imageAsset.height <= maxDimensions.height) {
        targetWidth = imageAsset.width
        targetHeight = imageAsset.height
      } else if (aspectRatio > maxDimensions.width / maxDimensions.height) {
        targetWidth = maxDimensions.width
        targetHeight = Math.round(maxDimensions.width / aspectRatio)
      } else {
        targetHeight = maxDimensions.height
        targetWidth = Math.round(maxDimensions.height * aspectRatio)
      }
    }

    // Start with calculated quality based on size
    let quality = calculateQuality(actualSize)
    const targetSizeBytes = 900 * 1024 // Target 900KB to leave some buffer
    let manipResult = null
    let attempts = 0
    const maxAttempts = 3

    // Multi-pass compression to ensure we get under target size
    while (attempts < maxAttempts) {
      manipResult = await ImageManipulator.manipulateAsync(
        imageAsset.uri,
        [
          {
            resize: {
              width: Math.round(targetWidth),
              height: Math.round(targetHeight),
            },
          },
        ],
        {
          compress: quality,
          format: ImageManipulator.SaveFormat.JPEG,
        },
      )

      // Try to get actual compressed size
      let compressedSize = 0
      try {
        compressedSize = await getFileSize(manipResult.uri)
      } catch {
        // Estimate compressed size if we can't get actual
        compressedSize = (manipResult.width * manipResult.height * 3 * quality) / 4
      }

      console.log(`Attempt ${attempts + 1}: Compressed to ${formatFileSize(compressedSize)} with quality ${quality}`)

      // If under target size, we're done
      if (compressedSize <= targetSizeBytes) {
        console.log(`Successfully compressed ${type} from ${formatFileSize(actualSize)} to ${formatFileSize(compressedSize)}`)
        return {
          uri: manipResult.uri,
          width: manipResult.width,
          height: manipResult.height,
          fileSize: compressedSize,
        }
      }

      // Otherwise, reduce quality and dimensions for next attempt
      quality = Math.max(0.1, quality * 0.7) // Reduce quality by 30%
      targetWidth = Math.round(targetWidth * 0.9) // Reduce dimensions by 10%
      targetHeight = Math.round(targetHeight * 0.9)
      attempts++
    }

    // If we still couldn't get it small enough, return the last attempt
    if (manipResult) {
      console.warn(`Could not compress ${type} to under 1MB after ${maxAttempts} attempts`)
      return {
        uri: manipResult.uri,
        width: manipResult.width,
        height: manipResult.height,
        fileSize: targetSizeBytes, // Use estimated size
      }
    }

    throw new Error('Failed to compress image')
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

  return `${Math.round((bytes / k ** i) * 100) / 100} ${sizes[i]}`
}
