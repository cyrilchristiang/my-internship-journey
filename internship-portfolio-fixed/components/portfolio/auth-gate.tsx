'use client'

import { useEffect, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import { getSupabase } from '@/lib/supabase'
import { PortfolioView } from './portfolio-view'

export function AuthGate() {
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    const sb = getSupabase()
    sb.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null))
    const { data } = sb.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  return <PortfolioView user={user} />
}
