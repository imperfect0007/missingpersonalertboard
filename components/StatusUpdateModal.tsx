'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { useToast } from '@/components/ui/use-toast'
import { supabase } from '@/lib/supabaseClient'
import { getCurrentProfile } from '@/lib/auth'
import type { MissingPerson } from '@/lib/supabaseClient'
import { Loader2, CheckCircle, XCircle, AlertTriangle, X } from 'lucide-react'

interface StatusUpdateModalProps {
  missingPerson: MissingPerson
  isOpen: boolean
  onClose: () => void
  onStatusUpdated: (updatedPerson: MissingPerson) => void
}

export default function StatusUpdateModal({ 
  missingPerson, 
  isOpen, 
  onClose, 
  onStatusUpdated 
}: StatusUpdateModalProps) {
  const [newStatus, setNewStatus] = useState<'active' | 'found' | 'closed'>(missingPerson.status)
  const [updateNote, setUpdateNote] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { toast } = useToast()

  if (!isOpen) return null

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'active':
        return {
          label: 'Still Missing',
          description: 'The person is still missing and search continues',
          icon: AlertTriangle,
          color: 'text-red-600'
        }
      case 'found':
        return {
          label: 'Found Safe',
          description: 'The person has been found and is safe',
          icon: CheckCircle,
          color: 'text-green-600'
        }
      case 'closed':
        return {
          label: 'Case Closed',
          description: 'The case is closed (no longer actively searching)',
          icon: XCircle,
          color: 'text-gray-600'
        }
      default:
        return {
          label: status,
          description: '',
          icon: AlertTriangle,
          color: 'text-gray-600'
        }
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (newStatus === missingPerson.status && !updateNote.trim()) {
      toast({
        title: "No Changes",
        description: "Please select a different status or add an update note.",
        variant: "destructive",
      })
      return
    }

    setIsSubmitting(true)

    try {
      const updates: any = {}
      
      if (newStatus !== missingPerson.status) {
        updates.status = newStatus
      }

      const { data, error } = await supabase
        .from('missing_persons')
        .update(updates)
        .eq('id', missingPerson.id)
        .select()
        .single()

      if (error) {
        throw new Error(error.message)
      }

      // If there's an update note, we could store it in a separate updates table
      // For now, we'll just show it in the toast
      
      const statusInfo = getStatusInfo(newStatus)
      
      toast({
        title: "Status Updated Successfully",
        description: `${missingPerson.name}'s case has been marked as "${statusInfo.label.toLowerCase()}".`,
      })

      // Send notifications if case is marked as found
      if (newStatus === 'found' && newStatus !== missingPerson.status) {
        try {
          const currentProfile = await getCurrentProfile()
          if (currentProfile) {
            const { sendStatusUpdateNotification } = await import('@/lib/alertSystem')
            await sendStatusUpdateNotification(missingPerson, newStatus, currentProfile)
          }
        } catch (notificationError) {
          console.error('Error sending status update notifications:', notificationError)
          // Don't fail the status update if notifications fail
        }
      }

      onStatusUpdated(data)
      onClose()
    } catch (error) {
      console.error('Error updating status:', error)
      toast({
        title: "Update Failed",
        description: error instanceof Error ? error.message : "Failed to update the status",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const currentStatusInfo = getStatusInfo(newStatus)
  const StatusIcon = currentStatusInfo.icon

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-end sm:items-center justify-center z-50 p-4 sm:p-4">
      <Card className="w-full max-w-md max-h-[90vh] overflow-y-auto sm:max-h-none">
        <CardHeader className="pb-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <CardTitle className="text-lg sm:text-xl">Update Case Status</CardTitle>
              <CardDescription className="mt-2 text-sm">
                Update the status for <span className="font-medium">{missingPerson.name}'s</span> case
              </CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose} className="flex-shrink-0">
              <X className="h-5 w-5" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Status Selection */}
            <div className="space-y-3">
              <Label htmlFor="status" className="text-base font-medium">Case Status</Label>
              <Select value={newStatus} onValueChange={(value) => setNewStatus(value as 'active' | 'found' | 'closed')}>
                <SelectTrigger className="h-12">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">
                    <div className="flex items-center py-2">
                      <AlertTriangle className="h-5 w-5 mr-3 text-red-600" />
                      <div>
                        <div className="font-medium">Still Missing</div>
                        <div className="text-xs text-gray-500">Person is still missing</div>
                      </div>
                    </div>
                  </SelectItem>
                  <SelectItem value="found">
                    <div className="flex items-center py-2">
                      <CheckCircle className="h-5 w-5 mr-3 text-green-600" />
                      <div>
                        <div className="font-medium">Found Safe</div>
                        <div className="text-xs text-gray-500">Person has been found</div>
                      </div>
                    </div>
                  </SelectItem>
                  <SelectItem value="closed">
                    <div className="flex items-center py-2">
                      <XCircle className="h-5 w-5 mr-3 text-gray-600" />
                      <div>
                        <div className="font-medium">Case Closed</div>
                        <div className="text-xs text-gray-500">No longer searching</div>
                      </div>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
              
              {/* Status Description */}
              <div className="flex items-center text-sm text-gray-600">
                <StatusIcon className={`h-4 w-4 mr-2 ${currentStatusInfo.color}`} />
                {currentStatusInfo.description}
              </div>
            </div>

            {/* Update Note */}
            <div className="space-y-2">
              <Label htmlFor="note">Update Note (Optional)</Label>
              <Textarea
                id="note"
                placeholder="Add any additional information about this status update..."
                value={updateNote}
                onChange={(e) => setUpdateNote(e.target.value)}
                rows={3}
              />
            </div>

            {/* Warning for Found/Closed */}
            {(newStatus === 'found' || newStatus === 'closed') && newStatus !== missingPerson.status && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <div className="flex items-start">
                  <AlertTriangle className="h-5 w-5 text-yellow-600 mr-2 mt-0.5 flex-shrink-0" />
                  <div className="text-sm">
                    <p className="font-medium text-yellow-800">Important Notice</p>
                    <p className="text-yellow-700 mt-1">
                      {newStatus === 'found' 
                        ? "Marking this case as 'Found Safe' will notify the community that the person has been located and is safe."
                        : "Closing this case will stop active community searching and notifications."
                      }
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-3 pt-6">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="flex-1 h-12 text-base"
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1 h-12 text-base font-medium"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Updating...
                  </>
                ) : (
                  'Update Status'
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
