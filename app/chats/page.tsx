'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Send, ArrowLeft, Search, Loader2 } from 'lucide-react'
import { formatDate } from '@/lib/utils/helpers'

export default function ChatsPage() {
  const router = useRouter()
  const supabase = createClient()
  const [user, setUser] = useState<any>(null)
  const [chats, setChats] = useState<any[]>([])
  const [selectedChat, setSelectedChat] = useState<any>(null)
  const [messages, setMessages] = useState<any[]>([])
  const [messageText, setMessageText] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSending, setIsSending] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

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

  // Load chats
  useEffect(() => {
    if (!user) return

    async function loadChats() {
      try {
        const { data, error } = await supabase
          .from('chats')
          .select(
            `
            *,
            initiator:profiles!initiator_id(name, id),
            responder:profiles!responder_id(name, id),
            lost_item:lost_items(title, id),
            found_item:found_items(title, id)
          `,
          )
          .or(`initiator_id.eq.${user.id},responder_id.eq.${user.id}`)
          .order('updated_at', { ascending: false })

        if (error) throw error
        setChats(data || [])
      } catch (error) {
        console.error('Error loading chats:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadChats()

    // Subscribe to chat updates
    const subscription = supabase
      .channel('chats-changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chats',
        },
        (payload) => {
          setChats((prev) => [payload.new, ...prev])
        },
      )
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }, [user, supabase])

  // Load messages for selected chat
  useEffect(() => {
    if (!selectedChat) return

    async function loadMessages() {
      try {
        const { data, error } = await supabase
          .from('messages')
          .select('*')
          .eq('chat_id', selectedChat.id)
          .order('created_at', { ascending: true })

        if (error) throw error
        setMessages(data || [])

        // Mark messages as seen
        await supabase
          .from('messages')
          .update({ seen: true })
          .eq('chat_id', selectedChat.id)
          .neq('sender_id', user.id)
      } catch (error) {
        console.error('Error loading messages:', error)
      }
    }

    loadMessages()

    // Subscribe to message updates
    const subscription = supabase
      .channel(`messages-${selectedChat.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `chat_id=eq.${selectedChat.id}`,
        },
        (payload) => {
          setMessages((prev) => [...prev, payload.new])
        },
      )
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }, [selectedChat, supabase, user])

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!messageText.trim() || !selectedChat) return

    setIsSending(true)
    try {
      const { error } = await supabase.from('messages').insert({
        chat_id: selectedChat.id,
        sender_id: user.id,
        content: messageText,
        seen: false,
      })

      if (error) throw error
      setMessageText('')
    } catch (error) {
      console.error('Error sending message:', error)
    } finally {
      setIsSending(false)
    }
  }

  const filteredChats = chats.filter((chat) => {
    const otherUser = chat.initiator_id === user?.id ? chat.responder : chat.initiator
    return otherUser.name.toLowerCase().includes(searchQuery.toLowerCase())
  })

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 p-4">
        <Link href="/home">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </Link>
        <h1 className="text-xl font-bold text-gray-900 mt-2">Messages</h1>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Chat List */}
        <div className="w-full md:w-72 bg-white border-r border-gray-200 flex flex-col">
          <div className="p-4 border-b border-gray-200">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                type="text"
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 border-gray-300"
              />
            </div>
          </div>

          <ScrollArea className="flex-1">
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
              </div>
            ) : filteredChats.length === 0 ? (
              <div className="p-4 text-center text-gray-500">No conversations yet</div>
            ) : (
              <div className="space-y-1 p-2">
                {filteredChats.map((chat) => {
                  const otherUser = chat.initiator_id === user?.id ? chat.responder : chat.initiator
                  const itemTitle =
                    chat.lost_item?.title || chat.found_item?.title || 'Item'

                  return (
                    <button
                      key={chat.id}
                      onClick={() => setSelectedChat(chat)}
                      className={`w-full text-left p-3 rounded-lg transition-colors ${
                        selectedChat?.id === chat.id
                          ? 'bg-blue-50 border border-blue-200'
                          : 'hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Avatar className="w-10 h-10">
                          <AvatarFallback className="bg-blue-200 text-blue-700">
                            {otherUser.name.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-900 truncate">
                            {otherUser.name}
                          </p>
                          <p className="text-xs text-gray-500 truncate">{itemTitle}</p>
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>
            )}
          </ScrollArea>
        </div>

        {/* Messages Area */}
        {selectedChat ? (
          <div className="hidden md:flex flex-col flex-1">
            {/* Chat Header */}
            <div className="bg-white border-b border-gray-200 p-4">
              {(() => {
                const otherUser =
                  selectedChat.initiator_id === user?.id
                    ? selectedChat.responder
                    : selectedChat.initiator
                return (
                  <div>
                    <h2 className="font-semibold text-gray-900">{otherUser.name}</h2>
                    <p className="text-xs text-gray-500">
                      {selectedChat.lost_item?.title || selectedChat.found_item?.title}
                    </p>
                  </div>
                )
              })()}
            </div>

            {/* Messages */}
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${
                      message.sender_id === user.id ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    <div
                      className={`max-w-xs px-4 py-2 rounded-lg ${
                        message.sender_id === user.id
                          ? 'bg-blue-500 text-white rounded-br-none'
                          : 'bg-gray-200 text-gray-900 rounded-bl-none'
                      }`}
                    >
                      <p className="text-sm">{message.content}</p>
                      <p className="text-xs mt-1 opacity-70">
                        {formatDate(message.created_at)}
                      </p>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>

            {/* Message Input */}
            <div className="bg-white border-t border-gray-200 p-4">
              <form onSubmit={handleSendMessage} className="flex gap-2">
                <Input
                  type="text"
                  placeholder="Type a message..."
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  disabled={isSending}
                  className="flex-1 border-gray-300"
                />
                <Button
                  type="submit"
                  disabled={isSending || !messageText.trim()}
                  className="bg-blue-500 hover:bg-blue-600"
                >
                  {isSending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </Button>
              </form>
            </div>
          </div>
        ) : (
          <div className="hidden md:flex flex-col items-center justify-center flex-1 text-gray-500">
            <p>Select a conversation to start messaging</p>
          </div>
        )}
      </div>
    </div>
  )
}
