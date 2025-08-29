'use client'

import React, { useState } from 'react'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import StatusUpdateModal from './StatusUpdateModal'
import type { MissingPerson, Profile } from '@/lib/supabaseClient'
import { Calendar, MapPin, User, AlertTriangle, Settings } from 'lucide-react'
import { format } from '@/utils/date'

interface MissingPersonCardProps {
  missingPerson: MissingPerson & {
    profiles?: Profile
  }
  onReportSighting: (missingPersonId: string) => void
  onStatusUpdated?: (updatedPerson: MissingPerson) => void
  currentUserProfile?: Profile | null
}

export default function MissingPersonCard({ 
  missingPerson, 
  onReportSighting, 
  onStatusUpdated,
  currentUserProfile 
}: MissingPersonCardProps) {
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false)
  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'MMM dd, yyyy')
    } catch {
      return dateString
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-red-100 text-red-800 border-red-200'
      case 'found':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'closed':
        return 'bg-gray-100 text-gray-800 border-gray-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getDaysAgo = (dateString: string) => {
    try {
      const lastSeenDate = new Date(dateString)
      const today = new Date()
      const diffTime = Math.abs(today.getTime() - lastSeenDate.getTime())
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
      return diffDays
    } catch {
      return null
    }
  }

  const daysAgo = missingPerson.last_seen_date ? getDaysAgo(missingPerson.last_seen_date) : null
  
  // Check if current user is the original poster
  const canUpdateStatus = currentUserProfile && currentUserProfile.id === missingPerson.posted_by

  const handleStatusUpdated = (updatedPerson: MissingPerson) => {
    if (onStatusUpdated) {
      onStatusUpdated(updatedPerson)
    }
  }

  return (
    <Card className="h-full flex flex-col hover:shadow-lg transition-shadow duration-200 border-l-4 border-l-blue-500">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start gap-3">
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-gray-900 truncate">
              {missingPerson.name}
            </h3>
            <div className="flex items-center flex-wrap gap-2 text-sm text-gray-500 mt-2">
              <span className="flex items-center bg-gray-100 px-2 py-1 rounded-full">
                <User className="h-3 w-3 mr-1" />
                {missingPerson.age}y, {missingPerson.gender}
              </span>
            </div>
          </div>
          <Badge className={`${getStatusColor(missingPerson.status)} text-xs font-medium px-2 py-1 rounded-full`}>
            {missingPerson.status}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="flex-1 p-4">
        <div className="space-y-4">
          {/* Photo */}
          {missingPerson.photo_url && (
            <div className="aspect-[4/3] relative rounded-xl overflow-hidden bg-gray-100 shadow-sm">
              <Image
                src={missingPerson.photo_url}
                alt={`Photo of ${missingPerson.name}`}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              />
            </div>
          )}

          {/* Description */}
          <div className="bg-gray-50 p-3 rounded-lg">
            <p className="text-sm text-gray-700 line-clamp-3 leading-relaxed">
              {missingPerson.description}
            </p>
          </div>

          {/* Last seen information */}
          <div className="space-y-3">
            <div className="flex items-start bg-red-50 p-3 rounded-lg border-l-4 border-red-400">
              <Calendar className="h-4 w-4 mr-2 text-red-500 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm text-red-800 font-medium">
                  Last seen {missingPerson.last_seen_date ? formatDate(missingPerson.last_seen_date) : 'Unknown'}
                </p>
                {daysAgo && (
                  <p className="text-xs text-red-600 mt-1">
                    {daysAgo} day{daysAgo !== 1 ? 's' : ''} ago
                  </p>
                )}
              </div>
            </div>
            
            {missingPerson.last_seen_text && (
              <div className="flex items-start bg-blue-50 p-3 rounded-lg border-l-4 border-blue-400">
                <MapPin className="h-4 w-4 mr-2 text-blue-500 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-blue-800 line-clamp-2">{missingPerson.last_seen_text}</p>
              </div>
            )}
          </div>

          {/* Reported by */}
          {missingPerson.profiles && (
            <div className="flex items-center justify-between text-xs text-gray-500 bg-gray-50 p-2 rounded-lg">
              <span>Reported by: <span className="font-medium">{missingPerson.profiles.full_name}</span></span>
              <span className="capitalize bg-gray-200 px-2 py-1 rounded-full">{missingPerson.profiles.role}</span>
            </div>
          )}
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0">
        <div className="w-full space-y-3">
          {/* Report Sighting Button - for everyone when case is active */}
          {missingPerson.status === 'active' && currentUserProfile && (
            <Button
              onClick={() => onReportSighting(missingPerson.id)}
              className="w-full h-12 text-base font-medium bg-orange-600 hover:bg-orange-700 text-white shadow-lg"
              size="lg"
            >
              <AlertTriangle className="h-5 w-5 mr-2" />
              Report Sighting
            </Button>
          )}
          
          {/* Status Update Button - only for original poster */}
          {canUpdateStatus && (
            <Button
              onClick={() => setIsStatusModalOpen(true)}
              className="w-full h-12 text-base font-medium shadow-md"
              variant={missingPerson.status === 'active' ? "secondary" : "outline"}
              size="lg"
            >
              <Settings className="h-5 w-5 mr-2" />
              Update Status
            </Button>
          )}
          
          {/* Quick Contact Info */}
          {missingPerson.status === 'active' && (
            <div className="text-center">
              <p className="text-xs text-gray-500 mb-2">See something? Report it immediately!</p>
              <div className="flex justify-center space-x-2">
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                  URGENT
                </span>
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                  HELP NEEDED
                </span>
              </div>
            </div>
          )}
        </div>
      </CardFooter>

      {/* Status Update Modal */}
      {canUpdateStatus && (
        <StatusUpdateModal
          missingPerson={missingPerson}
          isOpen={isStatusModalOpen}
          onClose={() => setIsStatusModalOpen(false)}
          onStatusUpdated={handleStatusUpdated}
        />
      )}
    </Card>
  )
}
