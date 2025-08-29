'use client'

import React from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Plus, AlertTriangle } from 'lucide-react'
import type { Profile } from '@/lib/supabaseClient'
import { canPostMissingPerson } from '@/lib/auth'

interface FloatingActionButtonProps {
  profile: Profile | null
}

export default function FloatingActionButton({ profile }: FloatingActionButtonProps) {
  if (!profile || !canPostMissingPerson(profile.role)) {
    return null
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 md:hidden group">
      <Button 
        asChild 
        size="lg" 
        className="h-16 w-16 rounded-full bg-gradient-to-br from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white shadow-2xl border-2 border-white hover:scale-110 transition-all duration-300 transform hover:rotate-3"
      >
        <Link href="/post">
          <Plus className="h-8 w-8" />
          <span className="sr-only">Report Missing Person</span>
        </Link>
      </Button>
      
      {/* Enhanced pulsing indicator for urgency */}
      <div className="absolute -top-2 -right-2 h-5 w-5 bg-gradient-to-br from-orange-400 to-orange-500 rounded-full animate-pulse shadow-lg">
        <div className="absolute inset-0 h-5 w-5 bg-gradient-to-br from-orange-400 to-orange-500 rounded-full animate-ping opacity-75"></div>
      </div>
      
      {/* Enhanced tooltip */}
      <div className="absolute bottom-20 right-0 mb-3 px-4 py-3 bg-gray-900 text-white text-sm rounded-xl opacity-0 pointer-events-none transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0 translate-y-2 shadow-xl">
        <div className="flex items-center space-x-2">
          <AlertTriangle className="h-4 w-4 text-orange-400" />
          <span className="font-medium">Report Missing Person</span>
        </div>
        <div className="absolute top-full right-6 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
      </div>
    </div>
  )
}


