'use client'

import React, { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useToast } from '@/components/ui/use-toast'
import ImageUploader from '@/components/ImageUploader'
import MapPicker from '@/components/MapPicker'
import { supabase } from '@/lib/supabaseClient'
import { getCurrentProfile } from '@/lib/auth'
import type { Profile, MissingPerson, Sighting } from '@/lib/supabaseClient'
import { Loader2, ArrowLeft, User, Calendar, MapPin } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'

interface SightingFormData {
  location: string
  lat: number | null
  lng: number | null
  description: string
  photoUrl: string
}

export default function ReportSightingPage() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [missingPerson, setMissingPerson] = useState<MissingPerson | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState<SightingFormData>({
    location: '',
    lat: null,
    lng: null,
    description: '',
    photoUrl: ''
  })

  const router = useRouter()
  const params = useParams()
  const { toast } = useToast()
  const missingPersonId = params.id as string

  useEffect(() => {
    const initializePage = async () => {
      try {
        // Check authentication
        const userProfile = await getCurrentProfile()
        if (!userProfile) {
          router.push('/auth/signin')
          return
        }
        setProfile(userProfile)

        // Fetch missing person details
        const { data: missingPersonData, error } = await supabase
          .from('missing_persons')
          .select(`
            id,
            name,
            age,
            gender,
            photo_url,
            last_seen_text,
            last_seen_date,
            description,
            status,
            last_seen_lat,
            last_seen_lng,
            posted_by,
            created_at,
            profiles (
              id,
              full_name,
              role
            )
          `)
          .eq('id', missingPersonId)
          .single()

        if (error) {
          throw new Error(error.message)
        }

        if (!missingPersonData) {
          toast({
            title: "Not Found",
            description: "Missing person record not found.",
            variant: "destructive",
          })
          router.push('/')
          return
        }

        // Check if the missing person record has a posted_by field
        if (!missingPersonData.posted_by) {
          console.error('Missing person record has no posted_by field:', missingPersonData)
          toast({
            title: "Invalid Record",
            description: "This missing person record is incomplete and cannot receive sighting reports. Please contact support.",
            variant: "destructive",
          })
          router.push('/')
          return
        }

        setMissingPerson(missingPersonData)

        // Try to get current location
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            (position) => {
              setFormData(prev => ({
                ...prev,
                lat: position.coords.latitude,
                lng: position.coords.longitude
              }))
            },
            (error) => {
              console.log('Geolocation error:', error)
              // Continue without location
            }
          )
        }
      } catch (error) {
        console.error('Error initializing page:', error)
        toast({
          title: "Error",
          description: "Failed to load missing person information.",
          variant: "destructive",
        })
        router.push('/')
      } finally {
        setIsLoading(false)
      }
    }

    if (missingPersonId) {
      initializePage()
    }
  }, [missingPersonId, router, toast])

  const handleInputChange = (field: keyof SightingFormData, value: string | number | null) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleLocationSelect = (lat: number, lng: number, address: string) => {
    setFormData(prev => ({
      ...prev,
      lat,
      lng,
      location: address
    }))
  }

  const handleImageUpload = (url: string) => {
    setFormData(prev => ({ ...prev, photoUrl: url }))
  }

  const handleImageUploadError = (error: string) => {
    toast({
      title: "Image Upload Error",
      description: error,
      variant: "destructive",
    })
  }

  const validateForm = (): boolean => {
    if (!formData.lat || !formData.lng) {
      toast({
        title: "Validation Error",
        description: "Please select a location on the map where you saw this person",
        variant: "destructive",
      })
      return false
    }

    if (!formData.description.trim()) {
      toast({
        title: "Validation Error",
        description: "Please provide a description of the sighting",
        variant: "destructive",
      })
      return false
    }

    if (!formData.photoUrl.trim()) {
      toast({
        title: "Validation Error",
        description: "Please upload a photo of the sighting. Photos are required for sighting reports.",
        variant: "destructive",
      })
      return false
    }

    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm() || !profile || !missingPerson) return

    setIsSubmitting(true)

    try {
      const sightingData = {
        missing_id: missingPersonId,
        reported_by: profile.id,
        location: formData.location,
        lat: formData.lat!,
        lng: formData.lng!,
        description: formData.description.trim(),
        photo_url: formData.photoUrl
      }

      const { data, error } = await supabase
        .from('sightings')
        .insert([sightingData])
        .select()
        .single()

      if (error) {
        throw new Error(error.message)
      }

      toast({
        title: "Sighting Reported Successfully",
        description: "Thank you for reporting this sighting. The family will be notified.",
      })

      // Send notification to family member
      try {
        console.log('Attempting to send sighting notification...')
        console.log('Missing person data:', missingPerson)
        console.log('Missing person posted_by:', missingPerson.posted_by)
        
        // Check if posted_by exists
        if (!missingPerson.posted_by) {
          console.error('Missing person has no posted_by field')
          toast({
            title: "Warning",
            description: "Missing person record is incomplete. Cannot send notification.",
            variant: "destructive",
          })
          return
        }
        
        const { sendSightingNotification } = await import('@/lib/alertSystem')
        await sendSightingNotification(data, missingPerson)
        console.log('Sighting notification sent successfully')
      } catch (notificationError) {
        console.error('Error sending notification:', notificationError)
        // Don't fail the form submission if notification fails
        toast({
          title: "Warning",
          description: "Sighting reported successfully, but family notification failed. Please contact support.",
          variant: "destructive",
        })
      }
      
      router.push('/')
    } catch (error) {
      console.error('Error submitting sighting:', error)
      toast({
        title: "Submission Error",
        description: error instanceof Error ? error.message : "Failed to submit the sighting report",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    } catch {
      return dateString
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (!missingPerson || !profile) {
    return null // Will redirect in useEffect
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Link href="/" className="inline-flex items-center text-blue-600 hover:text-blue-800">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Link>
        </div>

        {/* Information about what happens when reporting a sighting */}
        <div className="mb-6">
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="p-4">
              <h3 className="font-semibold text-blue-900 mb-2">What Happens When You Report a Sighting?</h3>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Your sighting report is immediately saved to our database</li>
                <li>• The family member who reported the missing person receives an email notification</li>
                <li>• Your report helps coordinate search efforts and bring the person home</li>
                <li>• All sighting reports are reviewed and verified by our team</li>
              </ul>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Missing Person Details */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>Missing Person Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {missingPerson.photo_url && (
                  <div className="aspect-square relative rounded-lg overflow-hidden bg-gray-100">
                    <Image
                      src={missingPerson.photo_url}
                      alt={`Photo of ${missingPerson.name}`}
                      fill
                      className="object-cover"
                    />
                  </div>
                )}

                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {missingPerson.name}
                  </h3>
                  <div className="flex items-center text-sm text-gray-600 mt-1">
                    <User className="h-4 w-4 mr-1" />
                    {missingPerson.age} years old, {missingPerson.gender}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center text-sm text-gray-600">
                    <Calendar className="h-4 w-4 mr-2" />
                    Last seen: {missingPerson.last_seen_date ? formatDate(missingPerson.last_seen_date) : 'Date not specified'}
                  </div>
                  <div className="flex items-start text-sm text-gray-600">
                    <MapPin className="h-4 w-4 mr-2 mt-0.5 flex-shrink-0" />
                    <span>{missingPerson.last_seen_text || 'Location not specified'}</span>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Description</h4>
                  <p className="text-sm text-gray-700">{missingPerson.description}</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sighting Report Form */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Report Sighting</CardTitle>
                <CardDescription>
                  If you have seen {missingPerson.name}, please provide details about the sighting.
                  This information will be shared with the family and authorities.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Location */}
                  <div className="space-y-2">
                    <Label>Sighting Location *</Label>
                    <MapPicker
                      onLocationSelect={handleLocationSelect}
                      initialLat={formData.lat || 40.7128}
                      initialLng={formData.lng || -74.0060}
                      initialAddress={formData.location}
                    />
                    <p className="text-sm text-gray-600">
                      Click on the map to mark where you saw {missingPerson.name}
                    </p>
                  </div>

                  {/* Description */}
                  <div className="space-y-2">
                    <Label htmlFor="description">Sighting Description *</Label>
                    <Textarea
                      id="description"
                      placeholder="Please describe what you saw, when you saw them, what they were wearing, who they were with, their condition, etc."
                      value={formData.description}
                      onChange={(e) => handleInputChange('description', e.target.value)}
                      rows={4}
                      required
                    />
                  </div>

                  {/* Photo Upload */}
                  <div className="space-y-2">
                    <Label>Photo *</Label>
                    <ImageUploader
                      onUploadComplete={handleImageUpload}
                      onUploadError={handleImageUploadError}
                      currentImageUrl={formData.photoUrl}
                      bucketPath="sightings"
                    />
                    <p className="text-sm text-gray-600">
                      A photo is required for sighting reports. Please upload a clear photo of the person at the location.
                    </p>
                  </div>

                  {/* Submit Button */}
                  <div className="pt-4">
                    <Button
                      type="submit"
                      className="w-full"
                      disabled={isSubmitting}
                      size="lg"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Submitting Report...
                        </>
                      ) : (
                        'Submit Sighting Report'
                      )}
                    </Button>
                  </div>

                  <div className="text-xs text-gray-500 text-center">
                    Your report will be shared with the family and authorities.
                    Please ensure all information is accurate.
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
