'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ItemList } from '@/components/ItemCard'
import {
  Search,
  Plus,
  Map,
  MessageCircle,
  User,
  Settings,
  LogOut,
  Menu,
  X,
} from 'lucide-react'
import { realtimeItems } from '@/lib/services/realtime'

const CATEGORIES = [
  'All',
  'phone',
  'bag',
  'wallet',
  'documents',
  'keys',
  'jewelry',
  'electronics',
  'clothing',
  'other',
]

export default function HomePage() {
  const router = useRouter()
  const supabase = createClient()
  const [user, setUser] = useState<any>(null)
  const [items, setItems] = useState<any[]>([])
  const [filteredItems, setFilteredItems] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [showMobileMenu, setShowMobileMenu] = useState(false)

  // Check auth
  useEffect(() => {
    async function checkAuth() {
      const {
        data: { session },
      } = await supabase.auth.getSession()
      if (!session) {
        router.push('/auth/login')
      } else {
        setUser(session.user)
      }
    }
    checkAuth()
  }, [router, supabase])

  // Load initial items
  useEffect(() => {
    async function loadItems() {
      try {
        setIsLoading(true)
        const [lostResult, foundResult] = await Promise.all([
          supabase
            .from('lost_items')
            .select('*, user:profiles(name, trust_score)')
            .order('created_at', { ascending: false })
            .limit(50),
          supabase
            .from('found_items')
            .select('*, user:profiles(name, trust_score)')
            .order('created_at', { ascending: false })
            .limit(50),
        ])

        if (lostResult.error) throw lostResult.error
        if (foundResult.error) throw foundResult.error

        const combinedItems = [
          ...lostResult.data.map((item: any) => ({
            ...item,
            type: 'lost',
            user_name: item.user?.name || 'Unknown',
            user_trust_score: item.user?.trust_score || 0,
          })),
          ...foundResult.data.map((item: any) => ({
            ...item,
            type: 'found',
            user_name: item.user?.name || 'Unknown',
            user_trust_score: item.user?.trust_score || 0,
          })),
        ].sort(
          (a, b) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
        )

        setItems(combinedItems)
      } catch (error) {
        console.error('Error loading items:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadItems()

    // Subscribe to real-time updates
    const subscription = supabase
      .channel('items-changes')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'lost_items' },
        (payload) => {
          setItems((prev) => [payload.new, ...prev])
        },
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'found_items' },
        (payload) => {
          setItems((prev) => [payload.new, ...prev])
        },
      )
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }, [supabase])

  // Filter items
  useEffect(() => {
    let filtered = items

    if (selectedCategory !== 'All') {
      filtered = filtered.filter((item) => item.category === selectedCategory)
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (item) =>
          item.title.toLowerCase().includes(query) ||
          item.description.toLowerCase().includes(query),
      )
    }

    setFilteredItems(filtered)
  }, [items, searchQuery, selectedCategory])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/auth/login')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold">LF</span>
              </div>
              <h1 className="text-xl font-bold text-gray-900 hidden sm:block">
                Lost & Found
              </h1>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setShowMobileMenu(!showMobileMenu)}
              className="lg:hidden p-2 hover:bg-gray-100 rounded-lg"
            >
              {showMobileMenu ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-4">
              <Link href="/home">
                <Button variant="ghost" size="sm">
                  Feed
                </Button>
              </Link>
              <Link href="/map">
                <Button variant="ghost" size="sm">
                  <Map className="w-4 h-4 mr-2" />
                  Map
                </Button>
              </Link>
              <Link href="/chats">
                <Button variant="ghost" size="sm">
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Messages
                </Button>
              </Link>
              <Link href="/profile">
                <Button variant="ghost" size="sm">
                  <User className="w-4 h-4 mr-2" />
                  Profile
                </Button>
              </Link>
              <Link href="/post">
                <Button className="bg-blue-500 hover:bg-blue-600">
                  <Plus className="w-4 h-4 mr-2" />
                  Post Item
                </Button>
              </Link>
            </nav>
          </div>

          {/* Mobile Menu */}
          {showMobileMenu && (
            <nav className="lg:hidden mt-4 pt-4 border-t border-gray-200 space-y-2">
              <Link href="/home" className="block">
                <Button variant="ghost" className="w-full justify-start">
                  Feed
                </Button>
              </Link>
              <Link href="/map" className="block">
                <Button variant="ghost" className="w-full justify-start">
                  <Map className="w-4 h-4 mr-2" />
                  Map
                </Button>
              </Link>
              <Link href="/chats" className="block">
                <Button variant="ghost" className="w-full justify-start">
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Messages
                </Button>
              </Link>
              <Link href="/profile" className="block">
                <Button variant="ghost" className="w-full justify-start">
                  <User className="w-4 h-4 mr-2" />
                  Profile
                </Button>
              </Link>
              <Link href="/post" className="block">
                <Button className="w-full bg-blue-500 hover:bg-blue-600 justify-start">
                  <Plus className="w-4 h-4 mr-2" />
                  Post Item
                </Button>
              </Link>
              <button
                onClick={handleLogout}
                className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </nav>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-6">
        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                type="text"
                placeholder="Search by title or description..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 border-gray-300"
              />
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="sm:w-48 border-gray-300">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Items Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <ItemList items={filteredItems} isLoading={isLoading} />
        </div>
      </main>
    </div>
  )
}
