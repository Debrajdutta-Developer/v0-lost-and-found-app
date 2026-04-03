// IMPORTANT: This file uses @supabase/supabase-js NOT @supabase/ssr
import { createClient as supabaseCreateClient } from '@supabase/supabase-js'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ''

export function createClient() {
  return supabaseCreateClient(url, key)
}
