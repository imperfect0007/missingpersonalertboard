// Test script for geocoding API routes
const testGeocoding = async () => {
  console.log('🧪 Testing Geocoding API Routes...\n')

  // Test reverse geocoding (coordinates to address)
  try {
    console.log('📍 Testing Reverse Geocoding (coordinates to address)...')
    const reverseResponse = await fetch('http://localhost:3000/api/geocode?lat=13.0721&lng=77.7922')
    const reverseData = await reverseResponse.json()
    console.log('✅ Reverse geocoding result:', reverseData)
  } catch (error) {
    console.error('❌ Reverse geocoding failed:', error.message)
  }

  // Test forward geocoding (address to coordinates)
  try {
    console.log('\n🔍 Testing Forward Geocoding (address to coordinates)...')
    const forwardResponse = await fetch('http://localhost:3000/api/geocode/search?q=Bangalore')
    const forwardData = await forwardResponse.json()
    console.log('✅ Forward geocoding result:', forwardData)
  } catch (error) {
    console.error('❌ Forward geocoding failed:', error.message)
  }

  console.log('\n🏁 Geocoding API tests completed!')
}

// Run tests if this file is executed directly
if (typeof window === 'undefined') {
  testGeocoding().catch(console.error)
}
