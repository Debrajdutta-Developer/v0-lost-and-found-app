'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import dynamic from 'next/dynamic'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { AlertCircle, Loader2, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

// Dynamically load the map component
const MapComponent = dynamic(() => import('@/components/Map'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-screen flex items-center justify-center bg-gray-100">
      <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
    </div>
  ),
})

export default function MapPage() {
  const supabase = createClient()
  const [items, setItems] = useState<any[]>([])
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    // Get user's current location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation([position.coords.latitude, position.coords.longitude])
        },
        (err) => {
          console.error('Geolocation error:', err)
          // Use default location if geolocation fails
          setUserLocation([40.7128, -74.006]) // New York
        },
      )
    }
  }, [])

  useEffect(() => {
    async function loadItems() {
      try {
        setIsLoading(true)
        const [lostResult, foundResult] = await Promise.all([
          supabase
            .from('lost_items')
            .select('*, user:profiles(name, trust_score)')
            .eq('status', 'active'),
          supabase
            .from('found_items')
            .select('*, user:profiles(name, trust_score)')
            .eq('status', 'active'),
        ])

        if (lostResult.error) throw lostResult.error
        if (foundResult.error) throw foundResult.error

        const combinedItems = [
          ...lostResult.data.map((item: any) => ({
            ...item,
            type: 'lost',
            user_name: item.user?.name || 'Unknown',
          })),
          ...foundResult.data.map((item: any) => ({
            ...item,
            type: 'found',
            user_name: item.user?.name || 'Unknown',
          })),
        ]

        setItems(combinedItems)
      } catch (err: any) {
        setError(err.message)
      } finally {
        setIsLoading(false)
      }
    }

    loadItems()

    // Subscribe to real-time updates
    const subscription = supabase
      .channel('map-items')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'lost_items' },
        (payload) => {
          setItems((prev) => [...prev, { ...payload.new, type: 'lost' }])
        },
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'found_items' },
        (payload) => {
          setItems((prev) => [...prev, { ...payload.new, type: 'found' }])
        },
      )
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }, [supabase])

  if (error) {
    return (
      <div className="w-full h-screen flex flex-col items-center justify-center bg-gray-50 gap-4">
        <AlertCircle className="w-12 h-12 text-red-500" />
        <p className="text-gray-900 font-medium">{error}</p>
        <Link href="/home">
          <Button className="bg-blue-500 hover:bg-blue-600">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="relative w-full h-screen">
      <MapComponent items={items} userLocation={userLocation} />

      {/* Header */}
      <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between">
        <Link href="/home">
          <Button
            variant="outline"
            className="bg-white shadow-lg hover:bg-gray-50 border-gray-200"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </Link>
        <Card className="px-4 py-2 shadow-lg">
          <p className="text-sm font-medium text-gray-700">
            {items.length} items nearby
          </p>
        </Card>
      </div>
    </div>
  )
}
