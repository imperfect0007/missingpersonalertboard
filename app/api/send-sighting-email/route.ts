import { NextRequest, NextResponse } from 'next/server'
import { sendEmail, generateSightingNotificationEmail } from '@/lib/emailService'

export async function POST(request: NextRequest) {
  try {
    console.log('📧 Backend: Starting email sending process...')
    
    const body = await request.json()
    console.log('📧 Backend: Request body received:', body)
    
    const { 
      to, 
      subject, 
      missingPersonName, 
      sightingLocation, 
      sightingDescription, 
      reporterName,
      sightingPhotoUrl,
      sightingLat,
      sightingLng,
      sightingTime
    } = body

    // Validate required fields
    if (!to || !subject || !missingPersonName || !sightingLocation || !sightingDescription || !reporterName) {
      console.error('❌ Backend: Missing required fields:', { to, subject, missingPersonName, sightingLocation, sightingDescription, reporterName })
      return NextResponse.json({
        success: false,
        error: 'Missing required fields'
      }, { status: 400 })
    }

    console.log('📧 Backend: Sending email to:', to)
    console.log('📧 Backend: Using Gmail SMTP service')

    // Generate the email HTML using our email service
    const html = generateSightingNotificationEmail(
      missingPersonName,
      sightingLocation,
      sightingDescription,
      reporterName,
      sightingPhotoUrl,
      sightingLat,
      sightingLng,
      sightingTime
    )

    console.log('📧 Backend: Calling Gmail SMTP service...')
    
    // Use our Gmail SMTP service
    const emailResult = await sendEmail({
      to: to,
      subject: subject,
      html: html
    })

    if (!emailResult) {
      console.error('❌ Backend: Gmail SMTP service failed')
      return NextResponse.json({
        success: false,
        error: 'Failed to send email via Gmail SMTP'
      }, { status: 500 })
    }

    console.log('✅ Backend: Email sent successfully via Gmail SMTP')
    return NextResponse.json({
      success: true,
      message: 'Email sent successfully via Gmail SMTP'
    })

  } catch (error) {
    console.error('❌ Backend: Email service error:', error)
    console.error('❌ Backend: Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : 'No stack trace',
      name: error instanceof Error ? error.name : 'Unknown error type'
    })
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
