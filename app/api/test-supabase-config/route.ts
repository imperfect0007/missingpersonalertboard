import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    
    if (!supabaseUrl || !supabaseAnonKey) {
      return NextResponse.json({
        configured: false,
        error: 'Missing Supabase environment variables',
        message: 'Please check your .env.local file',
        supabaseUrl: supabaseUrl ? 'Set' : 'Missing',
        supabaseAnonKey: supabaseAnonKey ? 'Set' : 'Missing'
      })
    }
    
    return NextResponse.json({
      configured: true,
      message: 'Supabase environment variables are loaded',
      supabaseUrl: supabaseUrl.substring(0, 30) + '...',
      supabaseAnonKey: supabaseAnonKey.substring(0, 20) + '...'
    })
    
  } catch (error) {
    return NextResponse.json({
      configured: false,
      error: 'Configuration check failed',
      message: error instanceof Error ? error.message : 'Unknown error'
    })
  }
}


