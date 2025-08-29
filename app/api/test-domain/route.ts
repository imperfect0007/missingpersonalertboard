import { NextResponse } from 'next/server'

export async function GET() {
  return NextResponse.json({
    message: 'App is working correctly!',
    domain: process.env.NEXT_PUBLIC_SITE_URL || 'Not set',
    timestamp: new Date().toISOString(),
    status: 'success'
  })
}
