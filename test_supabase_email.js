// Test script for Supabase email service
// Run with: node test_supabase_email.js

const { createClient } = require('@supabase/supabase-js')

// Load environment variables (you'll need to set these)
require('dotenv').config()

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Missing Supabase environment variables')
  console.error('Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseAnonKey)

async function testEmailService() {
  console.log('🧪 Testing Supabase Email Service...')
  
  try {
    // Test 1: Try Edge Function
    console.log('\n📧 Test 1: Testing Edge Function...')
    try {
      const { data, error } = await supabase.functions.invoke('send-email', {
        body: {
          to: 'test@example.com',
          subject: 'Test Email from Supabase',
          html: '<h1>Hello from Supabase!</h1><p>This is a test email.</p>'
        }
      })
      
      if (error) {
        console.log('⚠️ Edge Function not available:', error.message)
        throw error
      }
      
      console.log('✅ Edge Function working:', data)
      return
    } catch (edgeError) {
      console.log('⚠️ Edge Function failed, trying database method...')
    }
    
    // Test 2: Database logging method
    console.log('\n📧 Test 2: Testing Database Logging...')
    const { error: dbError } = await supabase
      .from('email_logs')
      .insert({
        recipient: 'test@example.com',
        subject: 'Test Email from Supabase',
        html_content: '<h1>Hello from Supabase!</h1><p>This is a test email.</p>',
        status: 'queued'
      })
    
    if (dbError) {
      console.error('❌ Database logging failed:', dbError)
      console.log('\n💡 You may need to create the email_logs table first')
      console.log('Run the SQL from: supabase/migrations/20241201000001_create_email_logs.sql')
    } else {
      console.log('✅ Email logged to database successfully')
      console.log('💡 Check your Supabase dashboard > Table Editor > email_logs')
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error)
  }
}

// Run the test
testEmailService()
  .then(() => {
    console.log('\n🏁 Test completed')
    process.exit(0)
  })
  .catch((error) => {
    console.error('💥 Test failed:', error)
    process.exit(1)
  })

