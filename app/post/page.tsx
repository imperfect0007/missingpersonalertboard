'use client'

import React, { useState, useEffect } from 'react'

// Force dynamic rendering
export const dynamic = 'force-dynamic'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/components/ui/use-toast'
import ImageUploader from '@/components/ImageUploader'
import MapPicker from '@/components/MapPicker'
import { supabase } from '@/lib/supabaseClient'
import { getCurrentProfile, canPostMissingPerson } from '@/lib/auth'
import type { Profile, MissingPerson } from '@/lib/supabaseClient'
import { Loader2, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

interface FormData {
  name: string
  age: string
  gender: 'male' | 'female' | 'other' | ''
  description: string
  lastSeenDate: string
  lastSeenText: string
  lastSeenLat: number | null
  lastSeenLng: number | null
  photoUrl: string
}

export default function PostMissingPersonPage() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState<FormData>({
    name: '',
    age: '',
    gender: '',
    description: '',
    lastSeenDate: '',
    lastSeenText: '',
    lastSeenLat: null,
    lastSeenLng: null,
    photoUrl: ''
  })

  const router = useRouter()
  const { toast } = useToast()

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const userProfile = await getCurrentProfile()
        if (!userProfile) {
          router.push('/auth/signin')
          return
        }
        
        if (!canPostMissingPerson(userProfile.role)) {
          toast({
            title: "Access Denied",
            description: "Only family members, NGO representatives, and police officers can post missing persons.",
            variant: "destructive",
          })
          router.push('/')
          return
        }

        setProfile(userProfile)
      } catch (error) {
        console.error('Error checking auth:', error)
        router.push('/auth/signin')
      } finally {
        setIsLoading(false)
      }
    }

    checkAuth()
  }, [router, toast])

  const handleInputChange = (field: keyof FormData, value: string | number | null) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleLocationSelect = (lat: number, lng: number, address: string) => {
    setFormData(prev => ({
      ...prev,
      lastSeenLat: lat,
      lastSeenLng: lng,
      lastSeenText: address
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
    if (!formData.name.trim()) {
      toast({
        title: "Validation Error",
        description: "Name is required",
        variant: "destructive",
      })
      return false
    }

    const age = parseInt(formData.age)
    if (!formData.age || isNaN(age) || age < 0 || age > 150) {
      toast({
        title: "Validation Error",
        description: "Please enter a valid age",
        variant: "destructive",
      })
      return false
    }

    if (!formData.gender) {
      toast({
        title: "Validation Error",
        description: "Gender is required",
        variant: "destructive",
      })
      return false
    }

    if (!formData.description.trim()) {
      toast({
        title: "Validation Error",
        description: "Description is required",
        variant: "destructive",
      })
      return false
    }

    if (!formData.lastSeenDate) {
      toast({
        title: "Validation Error",
        description: "Last seen date is required",
        variant: "destructive",
      })
      return false
    }

    if (!formData.lastSeenLat || !formData.lastSeenLng) {
      toast({
        title: "Validation Error",
        description: "Please select a location on the map",
        variant: "destructive",
      })
      return false
    }

    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm() || !profile) return

    setIsSubmitting(true)

    try {
      const missingPersonData = {
        name: formData.name.trim(),
        age: parseInt(formData.age),
        gender: formData.gender,
        description: formData.description.trim(),
        last_seen_date: formData.lastSeenDate,
        last_seen_text: formData.lastSeenText,
        last_seen_lat: formData.lastSeenLat!,
        last_seen_lng: formData.lastSeenLng!,
        photo_url: formData.photoUrl || null,
        posted_by: profile.id,
        status: 'active' as const
      }

      const { data, error } = await supabase
        .from('missing_persons')
        .insert([missingPersonData])
        .select()
        .single()

      if (error) {
        throw new Error(error.message)
      }

      toast({
        title: "Missing Person Report Submitted",
        description: "The missing person report has been posted successfully. The community will be notified.",
      })

      // Trigger alert system
      try {
        const { sendMissingPersonAlerts } = await import('@/lib/alertSystem')
        await sendMissingPersonAlerts(data)
      } catch (alertError) {
        console.error('Error sending alerts:', alertError)
        // Don't fail the form submission if alerts fail
      }
      
      router.push('/')
    } catch (error) {
      console.error('Error submitting form:', error)
      toast({
        title: "Submission Error",
        description: error instanceof Error ? error.message : "Failed to submit the report",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (!profile) {
    return null // Will redirect in useEffect
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Link href="/" className="inline-flex items-center text-blue-600 hover:text-blue-800">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Link>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Report Missing Person</CardTitle>
            <CardDescription>
              Please provide detailed information to help the community assist in finding the missing person.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Photo Upload */}
              <div className="space-y-2">
                <Label>Photo (Optional but Recommended)</Label>
                <ImageUploader
                  onUploadComplete={handleImageUpload}
                  onUploadError={handleImageUploadError}
                  currentImageUrl={formData.photoUrl}
                />
              </div>

              {/* Personal Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="Enter full name"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="age">Age *</Label>
                  <Input
                    id="age"
                    type="number"
                    placeholder="Enter age"
                    value={formData.age}
                    onChange={(e) => handleInputChange('age', e.target.value)}
                    min="0"
                    max="150"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="gender">Gender *</Label>
                <Select value={formData.gender} onValueChange={(value) => handleInputChange('gender', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  placeholder="Provide detailed description including physical appearance, clothing last seen wearing, any distinguishing features, etc."
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  rows={4}
                  required
                />
              </div>

              {/* Last Seen Information */}
              <div className="space-y-2">
                <Label htmlFor="lastSeenDate">Last Seen Date *</Label>
                <Input
                  id="lastSeenDate"
                  type="date"
                  value={formData.lastSeenDate}
                  onChange={(e) => handleInputChange('lastSeenDate', e.target.value)}
                  max={new Date().toISOString().split('T')[0]} // Can't be in the future
                  required
                />
              </div>

              {/* Location Picker */}
              <div className="space-y-2">
                <Label>Last Seen Location *</Label>
                <MapPicker
                  onLocationSelect={handleLocationSelect}
                  initialAddress={formData.lastSeenText}
                />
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
                    'Submit Missing Person Report'
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
