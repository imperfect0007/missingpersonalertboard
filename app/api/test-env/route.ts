import { NextResponse } from 'next/server'

export async function GET() {
  return NextResponse.json({
    message: 'Environment variables test',
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ? 'Set' : 'Not set',
    supabaseKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'Set' : 'Not set',
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'Not set',
    timestamp: new Date().toISOString(),
    status: 'success'
  })
}
