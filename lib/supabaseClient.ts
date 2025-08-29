import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables. Please check your .env.local file.')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database Types matching your Supabase schema
export interface Profile {
  id: string
  full_name: string
  role: 'family' | 'ngo' | 'police' | 'general'
  phone_number?: string
  email: string
  created_at: string
  updated_at: string
}

export interface MissingPerson {
  id: string
  posted_by: string
  name: string
  age: number
  gender: 'male' | 'female' | 'other'
  photo_url?: string
  last_seen_text?: string
  last_seen_date?: string
  description: string
  status: 'active' | 'found' | 'closed'
  last_seen_lat: number
  last_seen_lng: number
  created_at: string
}

export interface Sighting {
  id: string
  missing_id: string
  reported_by: string
  description: string
  photo_url?: string
  location: string
  lat: number
  lng: number
  created_at: string
}

export interface Alert {
  id: string
  user_id: string
  missing_id: string
  alert_type: 'email' | 'push'
  status: 'pending' | 'sent' | 'read'
  created_at: string
}


