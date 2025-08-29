'use client'

import React, { useState, useEffect } from 'react'

// Force dynamic rendering
export const dynamic = 'force-dynamic'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useToast } from '@/components/ui/use-toast'
import MissingPersonCard from '@/components/MissingPersonCard'
import DashboardMap from '@/components/DashboardMap'
import FloatingActionButton from '@/components/FloatingActionButton'
import { supabase } from '@/lib/supabaseClient'
import { getCurrentProfile, canPostMissingPerson } from '@/lib/auth'
import type { MissingPerson, Profile } from '@/lib/supabaseClient'
import { Search, Filter, Map, Grid, Loader2, Plus, AlertTriangle } from 'lucide-react'

type ViewMode = 'grid' | 'map'

interface Filters {
  search: string
  gender: string
  ageRange: string
  status: string
  location: string
}

export default function DashboardPage() {
  const [missingPersons, setMissingPersons] = useState<(MissingPerson & { profiles?: Profile })[]>([])
  const [filteredPersons, setFilteredPersons] = useState<(MissingPerson & { profiles?: Profile })[]>([])
  const [profile, setProfile] = useState<Profile | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const [filters, setFilters] = useState<Filters>({
    search: '',
    gender: 'all',
    ageRange: 'all',
    status: 'all',
    location: ''
  })

  const router = useRouter()
  const { toast } = useToast()

  useEffect(() => {
    const initializePage = async () => {
      try {
        console.log('Initializing page...')
        // Check if user is authenticated first
        const { data: { user } } = await supabase.auth.getUser()
        console.log('Auth check - User:', user?.id)
        
        if (user) {
          // User is authenticated, get profile and fetch data
          const userProfile = await getCurrentProfile()
          setProfile(userProfile)
          await fetchMissingPersons()
        } else {
          // User is not authenticated, just fetch public data
          await fetchMissingPersons()
        }
      } catch (error) {
        console.error('Error initializing page:', error)
        // Still try to fetch data even if auth fails
        await fetchMissingPersons()
      } finally {
        setIsLoading(false)
      }
    }

    initializePage()

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth state change:', event, session?.user?.id)
        if (event === 'SIGNED_IN' && session) {
          // User signed in, get profile and fetch data
          try {
            const userProfile = await getCurrentProfile()
            setProfile(userProfile)
            await fetchMissingPersons()
          } catch (error) {
            console.error('Error after sign in:', error)
          }
        } else if (event === 'SIGNED_OUT') {
          // User signed out, clear profile but keep data
          setProfile(null)
        }
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [missingPersons, filters])

  const fetchMissingPersons = async () => {
    try {
      const { data, error } = await supabase
        .from('missing_persons')
        .select(`
          *,
          profiles (
            id,
            full_name,
            role
          )
        `)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error fetching missing persons:', error)
        throw new Error(error.message)
      }

      setMissingPersons(data || [])
    } catch (error) {
      console.error('Error fetching missing persons:', error)
      toast({
        title: "Error",
        description: "Failed to load missing persons data",
        variant: "destructive",
      })
    }
  }

  const applyFilters = () => {
    let filtered = missingPersons

          // Search filter
      if (filters.search) {
        const searchLower = filters.search.toLowerCase()
        filtered = filtered.filter(person =>
          person.name.toLowerCase().includes(searchLower) ||
          person.description.toLowerCase().includes(searchLower) ||
          (person.last_seen_text && person.last_seen_text.toLowerCase().includes(searchLower))
        )
      }

    // Gender filter
    if (filters.gender && filters.gender !== 'all') {
      filtered = filtered.filter(person => person.gender === filters.gender)
    }

    // Age range filter
    if (filters.ageRange && filters.ageRange !== 'all') {
      filtered = filtered.filter(person => {
        const age = person.age
        switch (filters.ageRange) {
          case 'child':
            return age < 18
          case 'adult':
            return age >= 18 && age < 60
          case 'senior':
            return age >= 60
          default:
            return true
        }
      })
    }

    // Status filter
    if (filters.status && filters.status !== 'all') {
      filtered = filtered.filter(person => person.status === filters.status)
    }

    setFilteredPersons(filtered)
  }

  const handleFilterChange = (key: keyof Filters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }

  const clearFilters = () => {
    setFilters({
      search: '',
      gender: 'all',
      ageRange: 'all',
      status: 'all',
      location: ''
    })
  }

  const handleReportSighting = (missingPersonId: string) => {
    if (!profile) {
      router.push('/auth/signin')
      return
    }
    router.push(`/report/${missingPersonId}`)
  }

  const handleStatusUpdated = (updatedPerson: MissingPerson) => {
    // Update the person in both the main list and filtered list
    setMissingPersons(prev => 
      prev.map(person => 
        person.id === updatedPerson.id ? { ...person, ...updatedPerson } : person
      )
    )
    
    toast({
      title: "Status Updated",
      description: `${updatedPerson.name}'s case status has been updated successfully.`,
    })
  }

  const getStats = () => {
    const total = missingPersons.length
    const active = missingPersons.filter(p => p.status === 'active').length
    const found = missingPersons.filter(p => p.status === 'found').length
    return { total, active, found }
  }

  const stats = getStats()

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-orange-50">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading Missing Person Alert...</p>
        </div>
      </div>
    )
  }





  // Show dashboard for authenticated users
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="text-center sm:text-left">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
                Missing Person Alert Board
              </h1>
              <p className="text-gray-600 text-sm sm:text-base">
                Help bring missing persons home safely
              </p>
              {profile && (
                <div className="mt-2 text-xs text-gray-500">
                  Logged in as: {profile.full_name} ({profile.role})
                </div>
              )}
              {profile && profile.role === 'general' && (
                <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm text-blue-800">
                    <strong>General User:</strong> You can view all missing person reports and report sightings. 
                    To post missing person reports, you need a family, NGO, or police role.
                  </p>
                </div>
              )}
            </div>
            
            {profile && canPostMissingPerson(profile.role) && (
              <div className="flex justify-center sm:justify-end">
                <Button asChild size="lg" className="h-12 px-6 bg-red-600 hover:bg-red-700 text-white shadow-lg">
                  <a href="/post">
                    <Plus className="h-5 w-5 mr-2" />
                    Report Missing Person
                  </a>
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <Card className="bg-white shadow-md border-l-4 border-l-blue-500 hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Cases</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{stats.total}</p>
                </div>
                <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <Search className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white shadow-md border-l-4 border-l-red-500 hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Still Missing</p>
                  <p className="text-3xl font-bold text-red-600 mt-2">{stats.active}</p>
                  <p className="text-xs text-red-500 mt-1 font-medium">URGENT</p>
                </div>
                <div className="h-12 w-12 bg-red-100 rounded-full flex items-center justify-center">
                  <AlertTriangle className="h-6 w-6 text-red-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white shadow-md border-l-4 border-l-green-500 hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Found Safe</p>
                  <p className="text-3xl font-bold text-green-600 mt-2">{stats.found}</p>
                  <p className="text-xs text-green-500 mt-1 font-medium">SUCCESS</p>
                </div>
                <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center">
                  <Search className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters and View Toggle */}
        <Card className="mb-6 shadow-md">
          <CardHeader className="pb-4">
            <CardTitle className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <span className="flex items-center text-lg">
                <Filter className="h-5 w-5 mr-2" />
                Search & Filter
              </span>
              <div className="flex items-center justify-center space-x-2">
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                  className="flex-1 sm:flex-initial"
                >
                  <Grid className="h-4 w-4 mr-2" />
                  <span className="hidden sm:inline">Grid</span>
                </Button>
                <Button
                  variant={viewMode === 'map' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('map')}
                  className="flex-1 sm:flex-initial"
                >
                  <Map className="h-4 w-4 mr-2" />
                  <span className="hidden sm:inline">Map</span>
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Search Bar - Full Width on Mobile */}
              <div className="relative">
                <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <Input
                  placeholder="Search by name, description, location..."
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                  className="pl-10 h-12 text-base"
                />
              </div>

              {/* Filter Controls */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <Select value={filters.gender} onValueChange={(value) => handleFilterChange('gender', value)}>
                  <SelectTrigger className="h-12">
                    <SelectValue placeholder="Gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Genders</SelectItem>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={filters.ageRange} onValueChange={(value) => handleFilterChange('ageRange', value)}>
                  <SelectTrigger className="h-12">
                    <SelectValue placeholder="Age" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Ages</SelectItem>
                    <SelectItem value="child">Child (&lt;18)</SelectItem>
                    <SelectItem value="adult">Adult (18-59)</SelectItem>
                    <SelectItem value="senior">Senior (60+)</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={filters.status} onValueChange={(value) => handleFilterChange('status', value)}>
                  <SelectTrigger className="h-12">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="active">Still Missing</SelectItem>
                    <SelectItem value="found">Found Safe</SelectItem>
                    <SelectItem value="closed">Case Closed</SelectItem>
                  </SelectContent>
                </Select>

                <Button 
                  variant="outline" 
                  onClick={clearFilters}
                  className="h-12 text-sm font-medium"
                >
                  Clear All
                </Button>
              </div>

              {/* Active Filters Display */}
              {(filters.search || filters.gender !== 'all' || filters.ageRange !== 'all' || filters.status !== 'all') && (
                <div className="flex flex-wrap gap-2 pt-2">
                  <span className="text-sm text-gray-500">Active filters:</span>
                  {filters.search && (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      "{filters.search}"
                    </span>
                  )}
                  {filters.gender !== 'all' && (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                      {filters.gender}
                    </span>
                  )}
                  {filters.ageRange !== 'all' && (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      {filters.ageRange}
                    </span>
                  )}
                  {filters.status !== 'all' && (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                      {filters.status}
                    </span>
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Content */}
        {viewMode === 'map' ? (
          <Card>
            <CardHeader>
              <CardTitle>Missing Persons Map</CardTitle>
            </CardHeader>
            <CardContent>
              <DashboardMap 
                missingPersons={filteredPersons}
                height="500px"
                onMarkerClick={(person) => console.log('Clicked on:', person.name)}
              />
            </CardContent>
          </Card>
        ) : (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-2">
              <p className="text-sm text-gray-600 text-center sm:text-left">
                Showing <span className="font-semibold">{filteredPersons.length}</span> of <span className="font-semibold">{missingPersons.length}</span> cases
              </p>
              {filteredPersons.length > 0 && (
                <p className="text-xs text-gray-500 text-center sm:text-right">
                  Tap cards to see more details
                </p>
              )}
            </div>
            


            {filteredPersons.length === 0 ? (
              <Card className="shadow-lg">
                <CardContent className="text-center py-16 px-6">
                  <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-6">
                    <Search className="h-12 w-12 text-gray-400" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">No missing persons found</h3>
                  <p className="text-gray-600 mb-6 max-w-md mx-auto">
                    {missingPersons.length === 0 
                      ? "No missing person reports have been submitted yet. Be the first to help your community by reporting a missing person."
                      : "No cases match your current filters. Try adjusting your search criteria to see more results."
                    }
                  </p>
                  {missingPersons.length === 0 && profile && canPostMissingPerson(profile.role) && (
                    <Button asChild size="lg" className="bg-red-600 hover:bg-red-700">
                      <a href="/post">
                        <Plus className="h-5 w-5 mr-2" />
                        Report First Missing Person
                      </a>
                    </Button>
                  )}
                  {missingPersons.length === 0 && (!profile || !canPostMissingPerson(profile?.role)) && (
                    <div className="text-sm text-gray-500">
                      <p>Contact a family member, NGO, or police officer to report a missing person.</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredPersons.map((person) => (
                  <MissingPersonCard
                    key={person.id}
                    missingPerson={person}
                    onReportSighting={handleReportSighting}
                    onStatusUpdated={handleStatusUpdated}
                    currentUserProfile={profile}
                  />
                ))}
              </div>
            )}
          </div>
        )}
        
        {/* Floating Action Button for Mobile */}
        <FloatingActionButton profile={profile} />
      </div>
    </div>
  )
}
