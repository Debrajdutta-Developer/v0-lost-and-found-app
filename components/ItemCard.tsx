'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import Image from 'next/image'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { MapPin, Heart, MessageCircle, AlertCircle, Loader2, Plus } from 'lucide-react'
import { formatDate, truncateText } from '@/lib/utils/helpers'

interface ItemCardProps {
  id: string
  type: 'lost' | 'found'
  title: string
  description: string
  category: string
  imageUrl: string | null
  address: string
  createdAt: string
  userName: string
  userTrustScore: number
  distance?: number
}

export function ItemCard({
  id,
  type,
  title,
  description,
  category,
  imageUrl,
  address,
  createdAt,
  userName,
  userTrustScore,
  distance,
}: ItemCardProps) {
  const router = useRouter()
  const [liked, setLiked] = useState(false)

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      <div className="relative">
        {imageUrl && (
          <div className="relative w-full h-48 bg-gray-100">
            <Image
              src={imageUrl}
              alt={title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          </div>
        )}
        <div className="absolute top-3 right-3 flex gap-2">
          <Badge
            variant={type === 'lost' ? 'destructive' : 'default'}
            className={
              type === 'lost'
                ? 'bg-red-500 text-white'
                : 'bg-green-500 text-white'
            }
          >
            {type === 'lost' ? '🔍 Lost' : '✓ Found'}
          </Badge>
          <Badge variant="outline" className="bg-white">
            {category}
          </Badge>
        </div>
        <button
          onClick={() => setLiked(!liked)}
          className="absolute top-3 left-3 p-2 bg-white rounded-full shadow hover:bg-gray-100 transition-colors"
        >
          <Heart
            className={`w-5 h-5 ${liked ? 'fill-red-500 text-red-500' : 'text-gray-400'}`}
          />
        </button>
      </div>

      <CardContent className="p-4 space-y-3">
        <div>
          <h3 className="font-semibold text-lg line-clamp-2">{title}</h3>
          <p className="text-sm text-gray-600 line-clamp-2 mt-1">
            {truncateText(description, 100)}
          </p>
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-500">
          <MapPin className="w-4 h-4" />
          <span>{truncateText(address, 40)}</span>
          {distance && <span className="ml-auto font-medium">{distance.toFixed(1)} km</span>}
        </div>

        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-1">
            <div className="w-6 h-6 bg-blue-200 rounded-full flex items-center justify-center text-blue-700 font-bold">
              {userName.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="font-medium text-gray-900">{userName}</div>
              <div className="text-gray-500">Trust: {userTrustScore}</div>
            </div>
          </div>
          <span className="text-gray-500">{formatDate(createdAt)}</span>
        </div>

        <div className="flex gap-2 pt-2">
          <Button
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={() => router.push(`/items/${type}/${id}`)}
          >
            View Details
          </Button>
          <Button size="sm" className="flex-1 bg-blue-500 hover:bg-blue-600">
            <MessageCircle className="w-4 h-4 mr-1" />
            Message
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

interface ItemListProps {
  items: any[]
  isLoading?: boolean
  onLoadMore?: () => void
  hasMore?: boolean
}

export function ItemList({ items, isLoading, onLoadMore, hasMore }: ItemListProps) {
  if (isLoading && items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <Loader2 className="w-8 h-8 text-blue-500 animate-spin mb-2" />
        <p className="text-gray-600">Loading items...</p>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <AlertCircle className="w-12 h-12 text-gray-300 mb-3" />
        <p className="text-gray-600 font-medium">No items found</p>
        <p className="text-sm text-gray-500 mt-1">Try adjusting your filters or search terms</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {items.map((item) => (
        <ItemCard
          key={`${item.type}-${item.id}`}
          id={item.id}
          type={item.type}
          title={item.title}
          description={item.description}
          category={item.category}
          imageUrl={item.image_url}
          address={item.address}
          createdAt={item.created_at}
          userName={item.user_name}
          userTrustScore={item.user_trust_score}
          distance={item.distance}
        />
      ))}
      {hasMore && (
        <div className="flex justify-center pt-4">
          <Button
            variant="outline"
            onClick={onLoadMore}
            disabled={isLoading}
            className="w-full"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Loading...
              </>
            ) : (
              'Load More'
            )}
          </Button>
        </div>
      )}
    </div>
  )
}
