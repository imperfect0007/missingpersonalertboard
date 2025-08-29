import { NextRequest, NextResponse } from 'next/server'

// Force dynamic rendering for Vercel
export const dynamic = 'force-dynamic'

// Simple in-memory rate limiting (in production, use Redis or similar)
const requestCounts = new Map<string, { count: number, resetTime: number }>()

function isRateLimited(ip: string): boolean {
  const now = Date.now()
  const userData = requestCounts.get(ip)
  
  if (!userData || now > userData.resetTime) {
    // Reset counter every hour
    requestCounts.set(ip, { count: 1, resetTime: now + 60 * 60 * 1000 })
    return false
  }
  
  if (userData.count >= 10) { // Max 10 requests per hour per IP
    return true
  }
  
  userData.count++
  return false
}

export async function GET(request: NextRequest) {
  try {
    // Get client IP for rate limiting
    const ip = request.ip || request.headers.get('x-forwarded-for') || 'unknown'
    
    // Check rate limiting
    if (isRateLimited(ip)) {
      return NextResponse.json({
        success: false,
        error: 'Rate limit exceeded. Please try again later.',
        retryAfter: 3600 // 1 hour
      }, { 
        status: 429,
        headers: {
          'Retry-After': '3600'
        }
      })
    }

    const { searchParams } = new URL(request.url)
    const lat = searchParams.get('lat')
    const lng = searchParams.get('lng')
    
    if (!lat || !lng) {
      return NextResponse.json({
        success: false,
        error: 'Latitude and longitude are required'
      }, { status: 400 })
    }

    // Validate coordinate ranges
    const latNum = parseFloat(lat)
    const lngNum = parseFloat(lng)
    
    if (isNaN(latNum) || isNaN(lngNum) || 
        latNum < -90 || latNum > 90 || 
        lngNum < -180 || lngNum > 180) {
      return NextResponse.json({
        success: false,
        error: 'Invalid coordinates provided'
      }, { status: 400 })
    }

    // Use OpenStreetMap Nominatim API server-side (no CORS issues)
    let response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
      {
        headers: {
          'User-Agent': 'MissingPersonAlertBoard/1.0'
        }
      }
    )

    if (!response.ok) {
      console.warn('OpenStreetMap geocoding failed, trying fallback service...')
      
      // Fallback to a different free geocoding service
      try {
        response = await fetch(
          `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`,
          {
            headers: {
              'User-Agent': 'MissingPersonAlertBoard/1.0'
            }
          }
        )
        
        if (!response.ok) {
          throw new Error('Fallback geocoding service also failed')
        }
      } catch (fallbackError) {
        console.error('Fallback geocoding failed:', fallbackError)
        throw new Error('All geocoding services failed')
      }
    }

    const data = await response.json()
    
    // Handle different response formats from different services
    let address = ''
    if (data.display_name) {
      // OpenStreetMap format
      address = data.display_name
    } else if (data.locality && data.city) {
      // BigDataCloud format
      address = `${data.locality}, ${data.city}, ${data.countryName}`
    } else if (data.formatted) {
      // Alternative format
      address = data.formatted
    }
    
    if (address) {
      return NextResponse.json({
        success: true,
        address: address,
        lat: latNum,
        lng: lngNum
      })
    } else {
      // Fallback to coordinates if no address found
      return NextResponse.json({
        success: true,
        address: `${latNum.toFixed(6)}, ${lngNum.toFixed(6)}`,
        lat: latNum,
        lng: lngNum
      })
    }

  } catch (error) {
    console.error('Geocoding error:', error)
    
    // Return fallback coordinates on error
    const { searchParams } = new URL(request.url)
    const lat = searchParams.get('lat')
    const lng = searchParams.get('lng')
    
    if (lat && lng) {
      const latNum = parseFloat(lat)
      const lngNum = parseFloat(lng)
      
      return NextResponse.json({
        success: false,
        error: 'Geocoding failed',
        fallback: {
          address: `${latNum.toFixed(6)}, ${lngNum.toFixed(6)}`,
          lat: latNum,
          lng: lngNum
        }
      })
    } else {
      return NextResponse.json({
        success: false,
        error: 'Invalid coordinates provided'
      }, { status: 400 })
    }
  }
}
