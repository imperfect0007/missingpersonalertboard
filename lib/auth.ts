import { supabase } from './supabaseClient'
import type { Profile } from './supabaseClient'

export interface SignUpData {
  email: string
  password: string
  fullName: string
  role: 'family' | 'ngo' | 'police' | 'general'
  phoneNumber?: string
}

export interface SignInData {
  email: string
  password: string
}

export async function signUp(data: SignUpData) {
  const { email, password, fullName, role, phoneNumber } = data
  
  console.log('SignUp function called with:', { email, fullName, role, phoneNumber })
  
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        role,
        phone_number: phoneNumber
      }
    }
  })
  
  console.log('Supabase auth response:', { authData, authError })

  if (authError) {
    console.error('Auth signup failed:', authError)
    throw new Error(authError.message)
  }

  // Wait a moment for the trigger to create the profile, then verify it exists
  if (authData.user) {
    console.log('Waiting for profile creation...')
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Try to get the profile to ensure it was created
    const profile = await getCurrentProfile()
    if (profile) {
      console.log('Profile created successfully:', profile)
    } else {
      console.log('Profile not found, creating manually...')
      // If trigger failed, create profile manually
      await createProfileFromUserMetadata(authData.user)
    }
  }

  return authData
}

export async function signIn(data: SignInData) {
  const { email, password } = data
  
  console.log('SignIn function called with:', { email })
  
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email,
    password
  })

  if (authError) {
    console.error('SignIn failed:', authError)
    throw new Error(authError.message)
  }

  console.log('SignIn successful, user:', authData.user?.id)
  
  // Verify profile exists after signin
  if (authData.user) {
    const profile = await getCurrentProfile()
    if (profile) {
      console.log('Profile loaded after signin:', profile)
    } else {
      console.log('No profile found after signin, this might cause issues')
    }
  }

  return authData
}

export async function signOut() {
  const { error } = await supabase.auth.signOut()
  
  if (error) {
    throw new Error(error.message)
  }
}

export async function getCurrentUser() {
  const { data: { user }, error } = await supabase.auth.getUser()
  
  if (error) {
    throw new Error(error.message)
  }

  return user
}

export async function getCurrentProfile(): Promise<Profile | null> {
  try {
    const user = await getCurrentUser()
    console.log('getCurrentProfile - User found:', user?.id)
    
    if (!user) {
      console.log('getCurrentProfile - No user found')
      return null
    }

    console.log('getCurrentProfile - Fetching profile for user ID:', user.id)
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    if (error) {
      console.error('getCurrentProfile - Database error:', error)
      
      // If profile doesn't exist, try to create it from user metadata
      if (error.code === 'PGRST116') { // No rows returned
        console.log('getCurrentProfile - Profile not found, creating from metadata')
        return await createProfileFromUserMetadata(user)
      }
      
      return null
    }

    console.log('getCurrentProfile - Profile fetched successfully:', profile)
    return profile
  } catch (error) {
    console.error('getCurrentProfile - Unexpected error:', error)
    return null
  }
}

async function createProfileFromUserMetadata(user: any): Promise<Profile | null> {
  try {
    console.log('createProfileFromUserMetadata - Creating profile for user:', user.id)
    
    const profileData = {
      id: user.id,
      full_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'User',
      email: user.email || '',
      role: user.user_metadata?.role || 'general',
      phone_number: user.user_metadata?.phone_number || null
    }
    
    console.log('createProfileFromUserMetadata - Profile data:', profileData)
    
    const { data: profile, error } = await supabase
      .from('profiles')
      .insert(profileData)
      .select()
      .single()
    
    if (error) {
      console.error('createProfileFromUserMetadata - Insert error:', error)
      return null
    }
    
    console.log('createProfileFromUserMetadata - Profile created successfully:', profile)
    return profile
  } catch (error) {
    console.error('createProfileFromUserMetadata - Unexpected error:', error)
    return null
  }
}

export async function updateProfile(updates: Partial<Profile>) {
  const user = await getCurrentUser()
  
  if (!user) {
    throw new Error('No authenticated user')
  }

  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', user.id)
    .select()
    .single()

  if (error) {
    throw new Error(error.message)
  }

  return data
}

export function canPostMissingPerson(role: string | undefined): boolean {
  return role === 'family' || role === 'ngo' || role === 'police'
}
