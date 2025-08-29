import { NextRequest, NextResponse } from 'next/server'

// Force dynamic rendering for Vercel
export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get('q')
    
    if (!query) {
      return NextResponse.json({
        success: false,
        error: 'Search query is required'
      }, { status: 400 })
    }

    // Use OpenStreetMap Nominatim API for forward geocoding
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5&addressdetails=1`,
      {
        headers: {
          'User-Agent': 'MissingPersonAlertBoard/1.0'
        }
      }
    )

    if (!response.ok) {
      throw new Error(`Geocoding service responded with status: ${response.status}`)
    }

    const data = await response.json()
    
    if (data && Array.isArray(data) && data.length > 0) {
      const results = data.map((item: any) => ({
        lat: parseFloat(item.lat),
        lng: parseFloat(item.lon),
        display_name: item.display_name,
        type: item.type,
        importance: item.importance
      }))
      
      return NextResponse.json({
        success: true,
        results: results
      })
    } else {
      return NextResponse.json({
        success: false,
        error: 'No results found',
        results: []
      })
    }

  } catch (error) {
    console.error('Forward geocoding error:', error)
    
    return NextResponse.json({
      success: false,
      error: 'Geocoding service unavailable',
      results: []
    }, { status: 500 })
  }
}
