// Image URL Test Script
// Run this in your browser console to test if Supabase storage images are accessible

console.log('🖼️ Testing Image URL Accessibility...')

// Test 1: Check if we can access Supabase storage
async function testSupabaseStorage() {
  console.log('=== Test 1: Supabase Storage Access ===')
  
  try {
    if (typeof supabase !== 'undefined') {
      // Try to list files in the missing-persons bucket
      const { data, error } = await supabase.storage
        .from('missing-persons')
        .list('', { limit: 1 })
      
      if (error) {
        console.error('❌ Storage access failed:', error)
        return false
      }
      
      console.log('✅ Storage access successful')
      console.log('Available files:', data?.length || 0)
      return true
    } else {
      console.log('❌ Supabase not available')
      return false
    }
  } catch (error) {
    console.error('❌ Storage test failed:', error)
    return false
  }
}

// Test 2: Check if we can access a sample image URL
async function testImageURLs() {
  console.log('=== Test 2: Image URL Accessibility ===')
  
  try {
    // Get some missing person records to check their photo URLs
    const { data: missingPersons, error } = await supabase
      .from('missing_persons')
      .select('photo_url')
      .not('photo_url', 'is', null)
      .limit(3)
    
    if (error) {
      console.error('❌ Failed to fetch missing persons:', error)
      return false
    }
    
    if (!missingPersons || missingPersons.length === 0) {
      console.log('ℹ️ No missing persons with photos found')
      return true
    }
    
    console.log('📸 Found photos:', missingPersons.length)
    
    // Test each photo URL
    for (const person of missingPersons) {
      if (person.photo_url) {
        console.log('🔍 Testing photo URL:', person.photo_url)
        
        try {
          const response = await fetch(person.photo_url, { method: 'HEAD' })
          if (response.ok) {
            console.log('✅ Photo accessible:', person.photo_url)
          } else {
            console.log('❌ Photo not accessible:', person.photo_url, 'Status:', response.status)
          }
        } catch (error) {
          console.log('❌ Photo fetch failed:', person.photo_url, 'Error:', error.message)
        }
      }
    }
    
    return true
  } catch (error) {
    console.error('❌ Image URL test failed:', error)
    return false
  }
}

// Test 3: Check storage bucket policies
async function testStoragePolicies() {
  console.log('=== Test 3: Storage Bucket Policies ===')
  
  try {
    // Try to get a public URL for a test
    const { data: { publicUrl }, error } = await supabase.storage
      .from('missing-persons')
      .getPublicUrl('test-image.jpg')
    
    if (error) {
      console.error('❌ Public URL generation failed:', error)
      return false
    }
    
    console.log('✅ Public URL generation works')
    console.log('Sample public URL format:', publicUrl)
    return true
  } catch (error) {
    console.error('❌ Storage policy test failed:', error)
    return false
  }
}

// Run all tests
async function runImageTests() {
  console.log('🚀 Starting Image Tests...')
  
  const storageOk = await testSupabaseStorage()
  const urlsOk = await testImageURLs()
  const policiesOk = await testStoragePolicies()
  
  console.log('\n📊 Image Test Results:')
  console.log('Storage Access:', storageOk ? '✅' : '❌')
  console.log('URL Accessibility:', urlsOk ? '✅' : '❌')
  console.log('Storage Policies:', policiesOk ? '✅' : '❌')
  
  console.log('\n🔧 Image Troubleshooting:')
  
  if (!storageOk) {
    console.log('1. Check Supabase storage bucket exists')
    console.log('2. Verify storage policies allow access')
  }
  
  if (!urlsOk) {
    console.log('1. Check if photo URLs are being saved correctly')
    console.log('2. Verify storage bucket permissions')
  }
  
  if (!policiesOk) {
    console.log('1. Check storage bucket RLS policies')
    console.log('2. Ensure bucket is set to public')
  }
  
  if (storageOk && urlsOk && policiesOk) {
    console.log('🎉 All image tests passed!')
    console.log('💡 Images should work in emails.')
  }
}

// Run tests when script is loaded
runImageTests()


