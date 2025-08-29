import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  
  // Log all parameters received
  const allParams: Record<string, string> = {}
  searchParams.forEach((value, key) => {
    allParams[key] = value
  })
  
  console.log('Debug Auth - All parameters received:', allParams)
  
  return NextResponse.json({
    message: 'Debug route - check console logs',
    receivedParams: allParams,
    requestUrl: request.url,
    userAgent: request.headers.get('user-agent'),
    referer: request.headers.get('referer')
  })
}
