'use client'

// IMPORTANT: This file uses @supabase/supabase-js NOT @supabase/ssr
import { createClient as supabaseCreateClient } from '@supabase/supabase-js'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ''

let instance: ReturnType<typeof supabaseCreateClient> | null = null

export function createClient() {
  if (instance) return instance
  instance = supabaseCreateClient(url, key, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
  })
  return instance
}
