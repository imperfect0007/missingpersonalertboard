'use client'

import React from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { 
  Search, 
  Heart, 
  Users, 
  MapPin, 
  Shield, 
  Clock, 
  AlertTriangle,
  CheckCircle,
  ArrowRight,
  Phone
} from 'lucide-react'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50">

      {/* Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-red-100 text-red-800 text-sm font-medium mb-8">
              <AlertTriangle className="h-4 w-4 mr-2" />
              Community-Powered Missing Person Recovery
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
              Help Bring
              <span className="text-blue-600"> Missing Persons </span>
              Home Safely
            </h1>
            
            <p className="text-xl text-gray-600 mb-10 max-w-3xl mx-auto leading-relaxed">
              Join our community-driven platform to report missing persons, share sightings, 
              and coordinate search efforts. Every second counts, and every pair of eyes matters.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
              <Button asChild size="lg" className="h-14 px-8 bg-red-600 hover:bg-red-700 text-lg font-semibold shadow-lg">
                <Link href="/auth/signup">
                  <Heart className="h-5 w-5 mr-2" />
                  Join the Community
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="h-14 px-8 text-lg font-semibold">
                <Link href="/auth/signin">
                  <ArrowRight className="h-5 w-5 mr-2" />
                  Sign In to Help
                </Link>
              </Button>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-2xl mx-auto">
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600 mb-2">24/7</div>
                <div className="text-gray-600">Community Alert System</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600 mb-2">Real-time</div>
                <div className="text-gray-600">Sighting Reports</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-600 mb-2">Secure</div>
                <div className="text-gray-600">Data Protection</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              How Our Platform Helps Save Lives
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Our comprehensive system connects families, communities, and authorities 
              to maximize the chances of finding missing persons quickly.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <AlertTriangle className="h-8 w-8 text-red-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">
                  Instant Alerts
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  Report missing persons instantly and alert the entire community. 
                  Time-sensitive notifications reach everyone in the area immediately.
                </p>
              </CardContent>
            </Card>

            {/* Feature 2 */}
            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <MapPin className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">
                  Location Tracking
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  Interactive maps show last known locations and sighting reports. 
                  Visual tracking helps coordinate search efforts effectively.
                </p>
              </CardContent>
            </Card>

            {/* Feature 3 */}
            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Users className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">
                  Community Power
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  Harness the power of community. Every person becomes a potential 
                  helper in bringing missing persons home safely.
                </p>
              </CardContent>
            </Card>

            {/* Feature 4 */}
            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Shield className="h-8 w-8 text-purple-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">
                  Verified Reports
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  Only authorized family members, NGOs, and police can post reports. 
                  Ensures authenticity and prevents false alarms.
                </p>
              </CardContent>
            </Card>

            {/* Feature 5 */}
            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Clock className="h-8 w-8 text-orange-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">
                  Real-time Updates
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  Get instant notifications when someone is found safe. 
                  Status updates keep everyone informed of progress.
                </p>
              </CardContent>
            </Card>

            {/* Feature 6 */}
            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Phone className="h-8 w-8 text-yellow-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">
                  Mobile-First
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  Optimized for smartphones since people are always on the move. 
                  Report sightings instantly from anywhere.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Simple Steps to Make a Difference
            </h2>
            <p className="text-xl text-gray-600">
              Getting started is easy. Join our community and help save lives.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Step 1 */}
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-6">
                1
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Sign Up</h3>
              <p className="text-gray-600">
                Create your account and choose your role: General Public, Family Member, 
                NGO Representative, or Police Officer.
              </p>
            </div>

            {/* Step 2 */}
            <div className="text-center">
              <div className="w-16 h-16 bg-red-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-6">
                2
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Get Alerts</h3>
              <p className="text-gray-600">
                Receive notifications about missing persons in your area. 
                Stay informed and ready to help when needed.
              </p>
            </div>

            {/* Step 3 */}
            <div className="text-center">
              <div className="w-16 h-16 bg-green-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-6">
                3
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Help & Report</h3>
              <p className="text-gray-600">
                Report sightings, share information, and be part of the solution. 
                Your eyes and voice can bring someone home.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
            Every Second Counts. Every Person Matters.
          </h2>
          <p className="text-xl text-blue-100 mb-10">
            Join thousands of community members who are making a difference. 
            Together, we can bring missing persons home safely.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" className="h-14 px-8 bg-white text-blue-600 hover:bg-gray-100 text-lg font-semibold">
              <Link href="/auth/signup">
                <Heart className="h-5 w-5 mr-2" />
                Join Our Community
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="h-14 px-8 text-white border-white hover:bg-white hover:text-blue-600 text-lg font-semibold">
              <Link href="/auth/signin">
                Sign In to Dashboard
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-2 mb-4">
              <Search className="h-8 w-8 text-blue-400" />
              <span className="text-xl font-bold">Missing Person Alert</span>
            </div>
            <p className="text-gray-400 mb-6">
              A community-driven platform dedicated to bringing missing persons home safely.
            </p>
            <div className="flex flex-col sm:flex-row justify-center items-center space-y-2 sm:space-y-0 sm:space-x-6 text-sm text-gray-400">
              <span>© 2025 Missing Person Alert. All Rights Reserved.</span>
              <span className="hidden sm:inline">•</span>
              <span>Helping Communities Save Lives</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
