import { supabase } from './supabaseClient'
import type { MissingPerson, Profile, Sighting } from './supabaseClient'

// Calculate distance between two points using Haversine formula
export function calculateDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371 // Earth's radius in kilometers
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2)
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

function toRad(value: number): number {
  return value * Math.PI / 180
}

export async function sendMissingPersonAlerts(missingPerson: MissingPerson): Promise<void> {
  try {
    // Get the reporter's profile
    const { data: reporterProfile, error: reporterError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', missingPerson.posted_by)
      .single()

    if (reporterError || !reporterProfile) {
      console.error('Error fetching reporter profile:', reporterError)
      return
    }

    // For now, we'll send alerts to all users since we don't have location data for users
    // In a real implementation, you'd need to store user locations and calculate proximity
    const { data: allProfiles, error: profilesError } = await supabase
      .from('profiles')
      .select('*')

    if (profilesError) {
      console.error('Error fetching profiles:', profilesError)
      return
    }

    const alertPromises = allProfiles
      .filter(profile => profile.id !== missingPerson.posted_by) // Don't alert the reporter
      .map(async (profile) => {
        try {
          // Insert alert record
          const { error: alertError } = await supabase
            .from('alerts')
            .insert({
              user_id: profile.id,
              missing_id: missingPerson.id,
              alert_type: 'email',
              status: 'pending'
            })

          if (alertError) {
            console.error('Error inserting alert:', alertError)
            return
          }

          // Send email via backend API route
          const emailResponse = await fetch('/api/send-missing-person-email', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              to: profile.email,
              subject: `Missing Person Alert: ${missingPerson.name}`,
              missingPersonName: missingPerson.name,
              missingPersonAge: missingPerson.age,
              missingPersonLastSeen: missingPerson.last_seen_text || 'Location not specified',
              missingPersonDescription: missingPerson.description,
              reporterName: reporterProfile.full_name
            })
          })

          const emailResult = await emailResponse.json()

          if (emailResult.success) {
            console.log(`✅ Missing person alert sent to ${profile.email}`)
          } else {
            console.error(`❌ Failed to send missing person alert to ${profile.email}:`, emailResult.error)
          }

        } catch (error) {
          console.error(`Error sending alert to ${profile.email}:`, error)
        }
      })

    await Promise.allSettled(alertPromises)
    console.log(`Sent missing person alerts for ${missingPerson.name}`)

  } catch (error) {
    console.error('Error in sendMissingPersonAlerts:', error)
  }
}

export async function sendSightingNotification(
  sighting: Sighting,
  missingPerson: MissingPerson
): Promise<void> {
  try {
    console.log('Sending sighting notification for:', missingPerson.name)
    console.log('Missing person full data:', missingPerson)
    console.log('Missing person posted_by:', missingPerson.posted_by)
    console.log('Sighting data:', sighting)
    
    // Get the sighting reporter's profile
    const { data: reporterProfile, error: reporterError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', sighting.reported_by)
      .single()

    if (reporterError || !reporterProfile) {
      console.error('Error fetching sighting reporter profile:', reporterError)
      return
    }

    // Get the missing person's family contact
    const { data: familyProfile, error: familyError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', missingPerson.posted_by)
      .single()

    if (familyError || !familyProfile) {
      console.error('Error fetching family profile:', familyError)
      console.error('Tried to fetch profile with ID:', missingPerson.posted_by)
      return
    }

    console.log('Sending sighting notification to family member:', familyProfile.email)
    
    // Generate location text
    const locationText = sighting.location || `${sighting.lat}, ${sighting.lng}`
    
    // Debug coordinates to ensure they're correct
    console.log('Sighting coordinates:', { lat: sighting.lat, lng: sighting.lng })
    console.log('Missing person last seen coordinates:', { 
      lat: missingPerson.last_seen_lat, 
      lng: missingPerson.last_seen_lng 
    })
    console.log('Location text being sent:', locationText)
    
    // Validate that we have valid coordinates
    if (!sighting.lat || !sighting.lng) {
      console.error('Warning: Sighting coordinates are missing or invalid:', { lat: sighting.lat, lng: sighting.lng })
    } else {
      console.log('✅ Valid sighting coordinates confirmed:', { lat: sighting.lat, lng: sighting.lng })
    }
    
    // Prepare email data with clear coordinate information
    const emailData = {
      to: familyProfile.email,
      subject: `🚨 Sighting Reported: ${missingPerson.name}`,
      missingPersonName: missingPerson.name,
      sightingLocation: locationText,
      sightingDescription: sighting.description,
      reporterName: reporterProfile.full_name,
      sightingPhotoUrl: sighting.photo_url,
      sightingLat: sighting.lat,
      sightingLng: sighting.lng,
      sightingTime: sighting.created_at ? new Date(sighting.created_at).toLocaleString() : undefined
    }
    
    console.log('📧 Email data being sent:', emailData)
    
    // Send email via backend API route
    const emailResponse = await fetch('/api/send-sighting-email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(emailData)
    })

    const emailResult = await emailResponse.json()

    if (emailResult.success) {
      console.log(`✅ Sighting notification sent to family for ${missingPerson.name}`)
      
      // Also create an alert record in the database
      try {
        const { error: alertError } = await supabase
          .from('alerts')
          .insert({
            user_id: familyProfile.id,
            missing_id: missingPerson.id,
            alert_type: 'email',
            status: 'sent'
          })
        
        if (alertError) {
          console.error('Error creating alert record:', alertError)
        } else {
          console.log('Alert record created successfully')
        }
      } catch (alertError) {
        console.error('Error creating alert record:', alertError)
      }
    } else {
      console.error('❌ Failed to send sighting notification email:', emailResult.error)
    }

  } catch (error) {
    console.error('Error in sendSightingNotification:', error)
  }
}

export async function getUserAlertsCount(userId: string): Promise<number> {
  try {
    const { count, error } = await supabase
      .from('alerts')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .neq('status', 'read')

    if (error) {
      console.error('Error getting alerts count:', error)
      return 0
    }

    return count || 0
  } catch (error) {
    console.error('Error in getUserAlertsCount:', error)
    return 0
  }
}

export async function markAlertAsRead(alertId: string): Promise<void> {
  try {
    const { error } = await supabase
      .from('alerts')
      .update({ status: 'read' })
      .eq('id', alertId)

    if (error) {
      console.error('Error marking alert as read:', error)
    }
  } catch (error) {
    console.error('Error in markAlertAsRead:', error)
  }
}

export async function getUserAlerts(userId: string, limit: number = 10): Promise<any[]> {
  try {
    const { data, error } = await supabase
      .from('alerts')
      .select(`
        *,
        missing_persons (
          id,
          name,
          age,
          gender,
          last_seen_text,
          photo_url,
          status
        )
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) {
      console.error('Error fetching user alerts:', error)
      return []
    }

    return data || []
  } catch (error) {
    console.error('Error in getUserAlerts:', error)
    return []
  }
}

export async function sendStatusUpdateNotification(
  missingPerson: MissingPerson,
  newStatus: string,
  updaterProfile: Profile
): Promise<void> {
  try {
    // Only send notifications for "found" status updates
    if (newStatus !== 'found') {
      return
    }

    // Get all users who have alerts for this missing person
    const { data: alertedUsers, error: alertsError } = await supabase
      .from('alerts')
      .select(`
        user_id,
        profiles!user_id (
          id,
          full_name,
          email
        )
      `)
      .eq('missing_id', missingPerson.id)
      .neq('user_id', missingPerson.posted_by) // Don't notify the original poster

    if (alertsError) {
      console.error('Error fetching alerted users:', alertsError)
      return
    }

    const emailPromises = alertedUsers
      ?.filter(alert => alert.profiles)
      .map(async (alert) => {
        try {
          // Send email via backend API route
          const emailResponse = await fetch('/api/send-found-email', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              to: alert.profiles[0]?.email,
              subject: `Good News: ${missingPerson.name} has been found!`,
              missingPersonName: missingPerson.name,
              updaterName: updaterProfile.full_name
            })
          })

          const emailResult = await emailResponse.json()

          if (emailResult.success) {
            console.log(`✅ Found notification sent to ${alert.profiles[0]?.email}`)
          } else {
            console.error(`❌ Failed to send found notification to ${alert.profiles[0]?.email}:`, emailResult.error)
          }

        } catch (error) {
          console.error(`Error sending found notification to ${alert.profiles[0]?.email}:`, error)
        }
      }) || []

    await Promise.allSettled(emailPromises)
    console.log(`Sent "found" notifications for ${missingPerson.name}`)

  } catch (error) {
    console.error('Error in sendStatusUpdateNotification:', error)
  }
}
