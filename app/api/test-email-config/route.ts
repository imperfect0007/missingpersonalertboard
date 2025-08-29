import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const gmailUser = process.env.GMAIL_USER
    const gmailPassword = process.env.GMAIL_APP_PASSWORD
    
    if (!gmailUser || !gmailPassword) {
      return NextResponse.json({
        configured: false,
        error: 'Gmail SMTP not configured',
        message: 'Please add GMAIL_USER and GMAIL_APP_PASSWORD to your .env.local file'
      })
    }
    
    // Check if the Gmail credentials look valid
    if (!gmailUser.includes('@gmail.com')) {
      return NextResponse.json({
        configured: false,
        error: 'Invalid Gmail address',
        message: 'GMAIL_USER should be a valid Gmail address'
      })
    }
    
    if (gmailPassword.length < 10) {
      return NextResponse.json({
        configured: false,
        error: 'Invalid app password',
        message: 'GMAIL_APP_PASSWORD should be a valid Gmail app password'
      })
    }
    
    return NextResponse.json({
      configured: true,
      message: 'Gmail SMTP service is properly configured',
      gmailUser: gmailUser,
      passwordConfigured: !!gmailPassword
    })
    
  } catch (error) {
    return NextResponse.json({
      configured: false,
      error: 'Configuration check failed',
      message: error instanceof Error ? error.message : 'Unknown error'
    })
  }
}

