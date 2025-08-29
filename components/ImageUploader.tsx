'use client'

import React, { useState, useCallback } from 'react'
import { Upload, X, Image as ImageIcon, Loader2, Camera } from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { compressImage, validateImageFile } from '@/utils/imageCompression'
import { cn } from '@/utils/cn'

interface ImageUploaderProps {
  onUploadComplete: (url: string) => void
  onUploadError: (error: string) => void
  currentImageUrl?: string
  bucketPath?: string
  className?: string
  accept?: string
}

export default function ImageUploader({
  onUploadComplete,
  onUploadError,
  currentImageUrl,
  bucketPath = 'missing-persons',
  className,
  accept = 'image/jpeg,image/jpg,image/png,image/webp'
}: ImageUploaderProps) {
  const [isUploading, setIsUploading] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const [preview, setPreview] = useState<string | null>(currentImageUrl || null)
  const [showCameraOptions, setShowCameraOptions] = useState(false)

  const uploadToSupabase = async (file: File): Promise<string> => {
    const fileExt = file.name.split('.').pop()
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`
    const filePath = `${bucketPath}/${fileName}`

    const { data, error } = await supabase.storage
      .from('missing-persons')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      })

    if (error) {
      throw new Error(error.message)
    }

    const { data: { publicUrl } } = supabase.storage
      .from('missing-persons')
      .getPublicUrl(data.path)

    return publicUrl
  }

  const handleFileUpload = useCallback(async (file: File) => {
    try {
      setIsUploading(true)
      
      // Validate file
      validateImageFile(file)
      
      // Compress image
      const compressedFile = await compressImage(file)
      
      // Create preview
      const previewUrl = URL.createObjectURL(compressedFile)
      setPreview(previewUrl)
      
      // Upload to Supabase
      const publicUrl = await uploadToSupabase(compressedFile)
      
      onUploadComplete(publicUrl)
    } catch (error) {
      console.error('Upload error:', error)
      onUploadError(error instanceof Error ? error.message : 'Upload failed')
      setPreview(null)
    } finally {
      setIsUploading(false)
    }
  }, [onUploadComplete, onUploadError])

  const handleCameraCapture = useCallback(async () => {
    try {
      // Check if camera is available
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        onUploadError('Camera not available on this device')
        return
      }

      // Request camera access
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'environment', // Use back camera on mobile
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        } 
      })

      // Create video element to capture frame
      const video = document.createElement('video')
      video.srcObject = stream
      video.play()

      // Wait for video to be ready
      await new Promise((resolve) => {
        video.onloadedmetadata = () => resolve(true)
      })

      // Create canvas to capture the frame
      const canvas = document.createElement('canvas')
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        throw new Error('Could not get canvas context')
      }

      // Draw video frame to canvas
      ctx.drawImage(video, 0, 0)

      // Stop camera stream
      stream.getTracks().forEach(track => track.stop())

      // Convert canvas to blob
      canvas.toBlob(async (blob) => {
        if (blob) {
          // Create a file from the blob
          const file = new File([blob], `camera-${Date.now()}.jpg`, { type: 'image/jpeg' })
          await handleFileUpload(file)
        }
      }, 'image/jpeg', 0.9)

    } catch (error) {
      console.error('Camera error:', error)
      onUploadError(error instanceof Error ? error.message : 'Camera access failed')
    }
  }, [handleFileUpload, onUploadError])

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0])
    }
  }, [handleFileUpload])

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileUpload(e.target.files[0])
    }
  }, [handleFileUpload])

  const removeImage = useCallback(() => {
    setPreview(null)
    onUploadComplete('')
  }, [onUploadComplete])

  const isMobile = typeof window !== 'undefined' && /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)

  return (
    <div className={cn('w-full', className)}>
      {preview ? (
        <div className="relative">
          <div className="relative w-full h-48 bg-gray-100 rounded-lg overflow-hidden">
            <img
              src={preview}
              alt="Preview"
              className="w-full h-full object-cover"
            />
            {isUploading && (
              <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-white" />
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={removeImage}
            className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
            disabled={isUploading}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div
          className={cn(
            'relative border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors',
            dragActive && 'border-blue-400 bg-blue-50',
            isUploading && 'pointer-events-none opacity-50'
          )}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          {/* Hidden file input for gallery selection */}
          <input
            type="file"
            accept={accept}
            onChange={handleInputChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            disabled={isUploading}
            style={{ zIndex: 1 }}
          />
          
          <div className="flex flex-col items-center justify-center space-y-4">
            {isUploading ? (
              <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
            ) : (
              <>
                <Upload className="h-8 w-8 text-gray-400" />
                
                {/* Mobile Camera Button */}
                {isMobile && (
                  <button
                    type="button"
                    onClick={handleCameraCapture}
                    className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    disabled={isUploading}
                  >
                    <Camera className="h-5 w-5" />
                    <span>Take Photo</span>
                  </button>
                )}
              </>
            )}
            
            <div className="text-sm text-gray-600">
              {isUploading ? (
                <p>Compressing and uploading...</p>
              ) : (
                <>
                  <p className="font-medium">
                    {isMobile ? 'Tap to select from gallery or use camera' : 'Click to upload or drag and drop'}
                  </p>
                  <p className="text-xs text-gray-500">PNG, JPG, WebP up to 10MB</p>
                  <p className="text-xs text-gray-500">Images will be compressed to ~300KB</p>
                  {isMobile && (
                    <p className="text-xs text-blue-600 mt-1">
                      📱 Mobile: Use camera button above for direct photo capture
                    </p>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
