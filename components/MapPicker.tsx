'use client'

import React, { useState, useEffect } from 'react'
import dynamic from 'next/dynamic'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { MapPin, Loader2 } from 'lucide-react'

// Dynamically import Leaflet components to avoid SSR issues
const MapContainer = dynamic(() => import('react-leaflet').then(mod => mod.MapContainer), { 
  ssr: false,
  loading: () => <div className="w-full h-64 bg-gray-200 animate-pulse rounded-lg flex items-center justify-center">Loading map...</div>
})
const TileLayer = dynamic(() => import('react-leaflet').then(mod => mod.TileLayer), { ssr: false })
const Marker = dynamic(() => import('react-leaflet').then(mod => mod.Marker), { ssr: false })


interface MapPickerProps {
  onLocationSelect: (lat: number, lng: number, address: string) => void
  initialLat?: number
  initialLng?: number
  initialAddress?: string
}

interface LocationPickerProps {
  onLocationSelect: (lat: number, lng: number) => void
  selectedLat?: number
  selectedLng?: number
}

// Create LocationPicker as a dynamically imported component
const LocationPicker = dynamic(() => Promise.resolve(function LocationPickerComponent({ onLocationSelect, selectedLat, selectedLng }: LocationPickerProps) {
  const { useMapEvents } = require('react-leaflet')
  
  useMapEvents({
    click(e: any) {
      const { lat, lng } = e.latlng
      onLocationSelect(lat, lng)
    },
  })

  return selectedLat && selectedLng ? (
    <Marker position={[selectedLat, selectedLng]} />
  ) : null
}), { ssr: false })

export default function MapPicker({ 
  onLocationSelect, 
  initialLat = 40.7128, 
  initialLng = -74.0060,
  initialAddress = ''
}: MapPickerProps) {
  const [selectedLat, setSelectedLat] = useState<number | undefined>(initialLat)
  const [selectedLng, setSelectedLng] = useState<number | undefined>(initialLng)
  const [address, setAddress] = useState(initialAddress)
  const [isGeolocating, setIsGeolocating] = useState(false)
  const [isGeocoding, setIsGeocoding] = useState(false)
  const [geocodingError, setGeocodingError] = useState<string | null>(null)

  const handleLocationClick = async (lat: number, lng: number) => {
    setSelectedLat(lat)
    setSelectedLng(lng)
    setGeocodingError(null) // Clear previous errors
    await reverseGeocode(lat, lng)
  }

  const reverseGeocode = async (lat: number, lng: number) => {
    setIsGeocoding(true)
    setGeocodingError(null)
    
    try {
      // Use our backend API route instead of calling OpenStreetMap directly
      const response = await fetch(`/api/geocode?lat=${lat}&lng=${lng}`)
      const data = await response.json()
      
      if (data.success && data.address) {
        const formattedAddress = data.address
        setAddress(formattedAddress)
        onLocationSelect(lat, lng, formattedAddress)
        setGeocodingError(null)
      } else if (data.fallback) {
        // Use fallback coordinates if geocoding failed
        const fallbackAddress = data.fallback.address
        setAddress(fallbackAddress)
        onLocationSelect(lat, lng, fallbackAddress)
        setGeocodingError('Using coordinates as address (geocoding service unavailable)')
        console.warn('Using fallback address due to geocoding failure')
      } else {
        // Ultimate fallback
        const fallbackAddress = `${lat.toFixed(6)}, ${lng.toFixed(6)}`
        setAddress(fallbackAddress)
        onLocationSelect(lat, lng, fallbackAddress)
        setGeocodingError('Geocoding failed, using coordinates only')
        console.error('Geocoding failed and no fallback available')
      }
    } catch (error) {
      console.error('Reverse geocoding failed:', error)
      const fallbackAddress = `${lat.toFixed(6)}, ${lng.toFixed(6)}`
      setAddress(fallbackAddress)
      onLocationSelect(lat, lng, fallbackAddress)
      setGeocodingError('Network error, using coordinates only')
    } finally {
      setIsGeocoding(false)
    }
  }

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by this browser.')
      return
    }

    setIsGeolocating(true)
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude
        const lng = position.coords.longitude
        setSelectedLat(lat)
        setSelectedLng(lng)
        await reverseGeocode(lat, lng)
        setIsGeolocating(false)
      },
      (error) => {
        console.error('Error getting location:', error)
        alert('Unable to retrieve your location. Please select a location on the map.')
        setIsGeolocating(false)
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000
      }
    )
  }

    const geocodeAddress = async () => {
    if (!address.trim()) return
    
    setIsGeocoding(true)
    setGeocodingError(null)
    try {
      // Use our backend API route for forward geocoding
      const response = await fetch(`/api/geocode/search?q=${encodeURIComponent(address)}`)
      const data = await response.json()
      
      if (data.success && data.results && data.results.length > 0) {
        const result = data.results[0]
        const lat = result.lat
        const lng = result.lng
        setSelectedLat(lat)
        setSelectedLng(lng)
        onLocationSelect(lat, lng, result.display_name || address)
        setAddress(result.display_name || address)
        setGeocodingError(null)
      } else {
        setGeocodingError('Address not found. Please try a different address or select a location on the map.')
      }
    } catch (error) {
      console.error('Geocoding failed:', error)
      setGeocodingError('Error searching for address. Please try again.')
    } finally {
      setIsGeocoding(false)
    }
  }

  const handleAddressKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      geocodeAddress()
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <div className="flex-1">
          <Label htmlFor="address">Address or Location</Label>
          <Input
            id="address"
            type="text"
            placeholder="Enter address or click on map"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            onKeyPress={handleAddressKeyPress}
          />
        </div>
        <div className="flex gap-2 items-end">
          <Button
            type="button"
            variant="outline"
            onClick={geocodeAddress}
            disabled={isGeocoding || !address.trim()}
          >
            {isGeocoding ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Search'}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={getCurrentLocation}
            disabled={isGeolocating}
          >
            {isGeolocating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <MapPin className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>

      <div className="h-64 w-full rounded-lg overflow-hidden border">
        <MapContainer
          center={[selectedLat || initialLat, selectedLng || initialLng]}
          zoom={13}
          style={{ height: '100%', width: '100%' }}
          key={`${selectedLat}-${selectedLng}`} // Force re-render when location changes
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <LocationPicker 
            onLocationSelect={handleLocationClick}
            selectedLat={selectedLat}
            selectedLng={selectedLng}
          />
        </MapContainer>
      </div>

      {selectedLat && selectedLng && (
        <div className="text-sm text-gray-600 space-y-2">
          <p>Selected: {selectedLat.toFixed(6)}, {selectedLng.toFixed(6)}</p>
          {isGeocoding && <p className="text-blue-600">Getting address...</p>}
          {geocodingError && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
              <p className="text-yellow-800 text-xs">
                <span className="font-medium">Note:</span> {geocodingError}
              </p>
            </div>
          )}
          {address && !isGeocoding && !geocodingError && (
            <div className="bg-green-50 border border-green-200 rounded-md p-3">
              <p className="text-green-800 text-xs">
                <span className="font-medium">Address:</span> {address}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
