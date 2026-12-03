import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// Keep the portfolio connected to the Supabase project that owns its existing data.
// The newly connected project is empty, so injected Supabase env vars must not override it.
const SUPABASE_URL = 'https://ggtmodzfkqqnnbjxpxbn.supabase.co'
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_rS3vOaksO7pElP3f_Qyjdw_LWFRCdxV'

let client: SupabaseClient | null = null

export function getSupabase() {
  if (!client) client = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY)
  return client
}

export const PHOTO_BUCKET = 'internship-photos'
export const ADMIN_EMAIL = 'cyrilchristiang@gmail.com'
