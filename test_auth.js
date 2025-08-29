// Simple test script to verify authentication and profile creation
// Run this in your browser console to test the auth flow

console.log('Testing authentication flow...')

// Test 1: Check current auth state
async function testAuthState() {
  console.log('=== Test 1: Current Auth State ===')
  const { data: { user } } = await supabase.auth.getUser()
  console.log('Current user:', user)
  return user
}

// Test 2: Check profile
async function testProfile() {
  console.log('=== Test 2: Profile Check ===')
  try {
    const { getCurrentProfile } = await import('./lib/auth.js')
    const profile = await getCurrentProfile()
    console.log('Current profile:', profile)
    return profile
  } catch (error) {
    console.error('Error testing profile:', error)
    return null
  }
}

// Test 3: Check database connection
async function testDatabase() {
  console.log('=== Test 3: Database Connection ===')
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('count')
      .limit(1)
    
    if (error) {
      console.error('Database error:', error)
      return false
    }
    
    console.log('Database connection successful')
    return true
  } catch (error) {
    console.error('Database test failed:', error)
    return false
  }
}

// Run all tests
async function runTests() {
  console.log('Starting authentication tests...')
  
  const user = await testAuthState()
  const profile = await testProfile()
  const dbOk = await testDatabase()
  
  console.log('=== Test Results ===')
  console.log('User authenticated:', !!user)
  console.log('Profile exists:', !!profile)
  console.log('Database accessible:', dbOk)
  
  if (user && !profile) {
    console.log('⚠️  User is authenticated but profile is missing!')
    console.log('This suggests the database trigger failed or profile creation failed.')
  }
  
  if (user && profile) {
    console.log('✅ Everything is working correctly!')
    console.log('User role:', profile.role)
    console.log('Can post missing persons:', profile.role === 'family' || profile.role === 'ngo' || profile.role === 'police')
  }
}

// Run tests when this script is loaded
runTests()


