'use client'

import React from 'react'
import dynamic from 'next/dynamic'
import type { MissingPerson } from '@/lib/supabaseClient'

// Dynamically import Leaflet components to avoid SSR issues
const MapContainer = dynamic(() => import('react-leaflet').then(mod => mod.MapContainer), { 
  ssr: false,
  loading: () => <div className="w-full h-full bg-gray-200 animate-pulse rounded-lg flex items-center justify-center">Loading map...</div>
})
const TileLayer = dynamic(() => import('react-leaflet').then(mod => mod.TileLayer), { ssr: false })
const Marker = dynamic(() => import('react-leaflet').then(mod => mod.Marker), { ssr: false })
const Popup = dynamic(() => import('react-leaflet').then(mod => mod.Popup), { ssr: false })

interface DashboardMapProps {
  missingPersons: MissingPerson[]
  onMarkerClick?: (missingPerson: MissingPerson) => void
  center?: [number, number]
  zoom?: number
  height?: string
}

export default function DashboardMap({ 
  missingPersons, 
  onMarkerClick,
  center = [40.7128, -74.0060], // NYC as default
  zoom = 10,
  height = '400px'
}: DashboardMapProps) {
  // Calculate center based on missing persons if not provided
  const calculateCenter = (): [number, number] => {
    if (missingPersons.length === 0) return center
    
    const validLocations = missingPersons
      .filter(person => person.last_seen_lat && person.last_seen_lng)
    
    if (validLocations.length === 0) return center
    
    const avgLat = validLocations.reduce((sum, person) => sum + person.last_seen_lat, 0) / validLocations.length
    const avgLng = validLocations.reduce((sum, person) => sum + person.last_seen_lng, 0) / validLocations.length
    
    return [avgLat, avgLng]
  }

  const mapCenter = missingPersons.length > 0 ? calculateCenter() : center

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString()
    } catch {
      return dateString
    }
  }

  const getMarkerColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'red'
      case 'found':
        return 'green'
      case 'closed':
        return 'gray'
      default:
        return 'red'
    }
  }

  return (
    <div style={{ height }} className="w-full rounded-lg overflow-hidden border">
      <MapContainer
        center={mapCenter}
        zoom={zoom}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {missingPersons.map((person) => {
          if (!person.last_seen_lat || !person.last_seen_lng) return null
          
          return (
            <Marker
              key={person.id}
              position={[person.last_seen_lat, person.last_seen_lng]}
              eventHandlers={{
                click: () => onMarkerClick?.(person)
              }}
            >
            <Popup>
              <div className="min-w-[200px] p-2">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold text-gray-900">{person.name}</h3>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    person.status === 'active' ? 'bg-red-100 text-red-800' :
                    person.status === 'found' ? 'bg-green-100 text-green-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {person.status}
                  </span>
                </div>
                
                <div className="space-y-1 text-sm text-gray-600">
                  <p><strong>Age:</strong> {person.age}</p>
                  <p><strong>Gender:</strong> {person.gender}</p>
                  <p><strong>Last seen:</strong> {person.last_seen_date ? formatDate(person.last_seen_date) : 'Unknown'}</p>
                  <p><strong>Location:</strong> {person.last_seen_text || 'Unknown'}</p>
                </div>
                
                {person.description && (
                  <div className="mt-2 pt-2 border-t border-gray-200">
                    <p className="text-sm text-gray-700 line-clamp-3">
                      {person.description}
                    </p>
                  </div>
                )}
                
                {person.photo_url && (
                  <div className="mt-2 pt-2 border-t border-gray-200">
                    <img
                      src={person.photo_url}
                      alt={`Photo of ${person.name}`}
                      className="w-full h-20 object-cover rounded"
                    />
                  </div>
                )}
              </div>
            </Popup>
          </Marker>
          )
        })}
      </MapContainer>
    </div>
  )
}
