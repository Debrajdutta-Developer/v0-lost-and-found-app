'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  ArrowLeft,
  MapPin,
  Calendar,
  User,
  MessageCircle,
  Loader2,
  AlertCircle,
  Phone,
  Mail,
} from 'lucide-react'
import { formatDate } from '@/lib/utils/helpers'

export default function ItemDetailPage() {
  const params = useParams()
  const router = useRouter()
  const supabase = createClient()

  const itemType = params.itemType as 'lost' | 'found'
  const itemId = params.id as string

  const [item, setItem] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    async function loadData() {
      try {
        // Get current user
        const {
          data: { session },
        } = await supabase.auth.getSession()
        setUser(session?.user)

        // Load item
        const table = itemType === 'lost' ? 'lost_items' : 'found_items'
        const { data: itemData, error: itemError } = await supabase
          .from(table)
          .select('*, user:profiles(id, name, phone, photo_url, trust_score)')
          .eq('id', itemId)
          .single()

        if (itemError) throw itemError
        setItem(itemData)
      } catch (err: any) {
        setError(err.message)
      } finally {
        setIsLoading(false)
      }
    }

    loadData()
  }, [itemId, itemType, supabase])

  const handleMessage = async () => {
    if (!user || !item) return

    try {
      // Check if chat already exists
      const { data: existingChat } = await supabase
        .from('chats')
        .select('id')
        .or(
          `and(initiator_id.eq.${user.id},responder_id.eq.${item.user_id}),and(initiator_id.eq.${item.user_id},responder_id.eq.${user.id})`,
        )
        .single()

      let chatId = existingChat?.id

      // Create chat if it doesn't exist
      if (!chatId) {
        const { data: newChat, error: chatError } = await supabase
          .from('chats')
          .insert({
            initiator_id: user.id,
            responder_id: item.user_id,
            [itemType === 'lost' ? 'lost_item_id' : 'found_item_id']: itemId,
          })
          .select('id')
          .single()

        if (chatError) throw chatError
        chatId = newChat.id
      }

      router.push('/chats')
    } catch (err) {
      console.error('Error creating chat:', err)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
      </div>
    )
  }

  if (error || !item) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-4">
        <AlertCircle className="w-12 h-12 text-red-500" />
        <p className="text-gray-900 font-medium">{error || 'Item not found'}</p>
        <Link href="/home">
          <Button className="bg-blue-500 hover:bg-blue-600">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </Link>
      </div>
    )
  }

  const itemUser = item.user
  const isOwnItem = user?.id === item.user_id

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <Link href="/home">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6">
        <div className="grid md:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="md:col-span-2 space-y-6">
            {/* Image */}
            {item.image_url && (
              <div className="relative w-full h-96 bg-gray-100 rounded-lg overflow-hidden">
                <Image
                  src={item.image_url}
                  alt={item.title}
                  fill
                  className="object-cover"
                />
              </div>
            )}

            {/* Item Info */}
            <Card>
              <CardContent className="p-6 space-y-4">
                <div>
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <h1 className="text-3xl font-bold text-gray-900">{item.title}</h1>
                    <Badge
                      variant={itemType === 'lost' ? 'destructive' : 'default'}
                      className={
                        itemType === 'lost'
                          ? 'bg-red-500 text-white'
                          : 'bg-green-500 text-white'
                      }
                    >
                      {itemType === 'lost' ? '🔍 Lost' : '✓ Found'}
                    </Badge>
                  </div>
                  <Badge variant="outline">{item.category}</Badge>
                </div>

                <div className="pt-4 border-t border-gray-200">
                  <h2 className="font-semibold text-gray-900 mb-2">Description</h2>
                  <p className="text-gray-700 leading-relaxed">{item.description}</p>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-200">
                  <div className="flex items-center gap-2 text-gray-600">
                    <MapPin className="w-5 h-5 flex-shrink-0" />
                    <span>{item.address}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <Calendar className="w-5 h-5 flex-shrink-0" />
                    <span>{formatDate(item.created_at)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* User Card */}
            <Card>
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-blue-200 rounded-full flex items-center justify-center text-blue-700 font-bold text-lg flex-shrink-0">
                    {itemUser.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-gray-900 truncate">
                      {itemUser.name}
                    </h3>
                    <p className="text-sm text-gray-600">Trust Score: {itemUser.trust_score}</p>
                  </div>
                </div>

                {/* Contact Info */}
                <div className="space-y-2 pt-4 border-t border-gray-200">
                  {itemUser.phone && (
                    <div className="flex items-center gap-2 text-gray-700">
                      <Phone className="w-4 h-4 text-gray-500" />
                      <span className="text-sm">{itemUser.phone}</span>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                {!isOwnItem && (
                  <div className="space-y-2 pt-4 border-t border-gray-200">
                    <Button
                      onClick={handleMessage}
                      className="w-full bg-blue-500 hover:bg-blue-600"
                    >
                      <MessageCircle className="w-4 h-4 mr-2" />
                      Send Message
                    </Button>
                  </div>
                )}

                {isOwnItem && (
                  <div className="text-center text-sm text-gray-600 pt-4 border-t border-gray-200">
                    <p>This is your post</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Status Card */}
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold text-gray-900 mb-2">Status</h3>
                <Badge variant={item.status === 'active' ? 'default' : 'secondary'}>
                  {item.status === 'active' ? '🟢 Active' : '🔴 Resolved'}
                </Badge>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
