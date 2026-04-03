import { createClient } from '@/lib/supabase/server'
import { type Database } from '@/types/supabase'

export type Item = Database['public']['Tables']['lost_items']['Row'] | Database['public']['Tables']['found_items']['Row']

export async function getItemsNearby(
  userLat: number,
  userLng: number,
  radiusKm: number = 50,
  limit: number = 50,
) {
  const supabase = await createClient()

  // Get both lost and found items
  const [lostResult, foundResult] = await Promise.all([
    supabase.from('lost_items').select('*').limit(limit),
    supabase.from('found_items').select('*').limit(limit),
  ])

  if (lostResult.error) throw lostResult.error
  if (foundResult.error) throw foundResult.error

  const items: (Item & { type: string; distance?: number })[] = [
    ...lostResult.data.map((item) => ({ ...item, type: 'lost' })),
    ...foundResult.data.map((item) => ({ ...item, type: 'found' })),
  ]

  // Calculate distances and filter
  return items
    .map((item) => {
      const distance = calculateDistance(userLat, userLng, item.latitude, item.longitude)
      return { ...item, distance }
    })
    .filter((item) => item.distance <= radiusKm)
    .sort((a, b) => (a.distance || 0) - (b.distance || 0))
}

export async function searchItems(query: string, category?: string) {
  const supabase = await createClient()

  const queryBuilder = supabase
    .from('lost_items')
    .select('*')
    .or(`title.ilike.%${query}%,description.ilike.%${query}%`)

  const foundBuilder = supabase
    .from('found_items')
    .select('*')
    .or(`title.ilike.%${query}%,description.ilike.%${query}%`)

  if (category) {
    queryBuilder.eq('category', category)
    foundBuilder.eq('category', category)
  }

  const [lostResult, foundResult] = await Promise.all([queryBuilder, foundBuilder])

  if (lostResult.error) throw lostResult.error
  if (foundResult.error) throw foundResult.error

  return [
    ...lostResult.data.map((item) => ({ ...item, type: 'lost' })),
    ...foundResult.data.map((item) => ({ ...item, type: 'found' })),
  ]
}

export async function getItemById(id: string, type: 'lost' | 'found') {
  const supabase = await createClient()
  const table = type === 'lost' ? 'lost_items' : 'found_items'

  const { data, error } = await supabase
    .from(table)
    .select('*')
    .eq('id', id)
    .single()

  if (error) throw error
  return data
}

function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}
