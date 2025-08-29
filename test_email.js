// Test script for email service
// Run with: node test_email.js

require('dotenv').config()

console.log('🧪 Testing Email Service Configuration...\n')

// Check environment variables
console.log('📋 Environment Variables Check:')
console.log('- GMAIL_USER:', process.env.GMAIL_USER ? '✅ Set' : '❌ Missing')
console.log('- GMAIL_APP_PASSWORD:', process.env.GMAIL_APP_PASSWORD ? '✅ Set' : '❌ Missing')
console.log('- NEXT_PUBLIC_SITE_URL:', process.env.NEXT_PUBLIC_SITE_URL || '❌ Missing')

if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
  console.log('\n❌ Email configuration incomplete!')
  console.log('Please create a .env file with GMAIL_USER and GMAIL_APP_PASSWORD')
  console.log('See ENVIRONMENT_SETUP.md for detailed instructions')
  process.exit(1)
}

console.log('\n✅ Environment variables are set')
console.log('Testing email service...\n')

// Test the email service
async function testEmail() {
  try {
    const { sendEmail } = require('./lib/emailService')
    
    console.log('📧 Sending test email...')
    const result = await sendEmail({
      to: process.env.GMAIL_USER, // Send to yourself for testing
      subject: '🧪 Test Email - Missing Person Alert Board',
      html: `
        <h1>Test Email</h1>
        <p>This is a test email to verify your email configuration is working.</p>
        <p><strong>Time:</strong> ${new Date().toLocaleString()}</p>
        <p><strong>Environment:</strong> ${process.env.NODE_ENV || 'development'}</p>
      `
    })
    
    if (result.success) {
      console.log('✅ Email sent successfully!')
      console.log('Message ID:', result.messageId)
      console.log('\n📬 Check your Gmail inbox for the test email')
    } else {
      console.log('❌ Email failed:', result.error)
    }
    
  } catch (error) {
    console.error('💥 Test failed with error:', error.message)
    console.error('Full error:', error)
  }
}

testEmail()
  .then(() => {
    console.log('\n🏁 Email test completed')
    process.exit(0)
  })
  .catch((error) => {
    console.error('💥 Test failed:', error)
    process.exit(1)
  })
