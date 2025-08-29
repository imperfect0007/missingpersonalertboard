import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url)
  
  // Supabase sends these parameters in the confirmation email
  const code = requestUrl.searchParams.get('code')
  const token_hash = requestUrl.searchParams.get('token_hash')
  const type = requestUrl.searchParams.get('type')
  const next = requestUrl.searchParams.get('next') || '/dashboard'

  console.log('Auth callback received:', { code, token_hash, type, next })

  if (code || token_hash) {
    const cookieStore = await cookies()
    
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll()
          },
          setAll(cookiesToSet) {
            try {
              cookiesToSet.forEach(({ name, value, options }) =>
                cookieStore.set(name, value, options)
              )
            } catch {
              // The `setAll` method was called from a Server Component.
              // This can be ignored if you have middleware refreshing
              // user sessions.
            }
          },
        },
      }
    )
    
    try {
      // Try to exchange the code for a session
      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code)
        if (!error) {
          console.log('Successfully exchanged code for session')
          return NextResponse.redirect(`${requestUrl.origin}${next}`)
        }
      }
      
      // If code exchange failed or no code, try to verify the user
      if (token_hash && type === 'signup') {
        const { error } = await supabase.auth.verifyOtp({
          token_hash,
          type: 'signup'
        })
        
        if (!error) {
          console.log('Successfully verified signup')
          return NextResponse.redirect(`${requestUrl.origin}${next}`)
        }
      }
      
      console.error('Failed to authenticate:', { code, token_hash, type })
      
    } catch (error) {
      console.error('Error in auth callback:', error)
    }
  }

  // If there's an error or no valid parameters, redirect to signin
  console.log('Redirecting to signin due to authentication failure')
  return NextResponse.redirect(
    `${requestUrl.origin}/auth/signin?error=Invalid confirmation link`
  )
}
