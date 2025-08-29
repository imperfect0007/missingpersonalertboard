import imageCompression from 'browser-image-compression'

export interface CompressionOptions {
  maxSizeMB?: number
  maxWidthOrHeight?: number
  useWebWorker?: boolean
  quality?: number
}

export const defaultCompressionOptions: CompressionOptions = {
  maxSizeMB: 0.3, // 300KB
  maxWidthOrHeight: 800,
  useWebWorker: true,
  quality: 0.7 // 70% quality
}

export async function compressImage(
  file: File, 
  options: CompressionOptions = defaultCompressionOptions
): Promise<File> {
  try {
    const compressedFile = await imageCompression(file, {
      ...defaultCompressionOptions,
      ...options
    })
    
    console.log(`Original size: ${(file.size / 1024 / 1024).toFixed(2)} MB`)
    console.log(`Compressed size: ${(compressedFile.size / 1024 / 1024).toFixed(2)} MB`)
    
    return compressedFile
  } catch (error) {
    console.error('Error compressing image:', error)
    throw new Error('Failed to compress image')
  }
}

export function validateImageFile(file: File): boolean {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
  const maxSize = 10 * 1024 * 1024 // 10MB before compression
  
  if (!allowedTypes.includes(file.type)) {
    throw new Error('Only JPEG, PNG, and WebP images are allowed')
  }
  
  if (file.size > maxSize) {
    throw new Error('Image size must be less than 10MB')
  }
  
  return true
}
