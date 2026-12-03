'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { getSupabase } from '@/lib/supabase'
import { primaryButton, TextField } from './fields'

export function ResetPasswordForm() {
  const router = useRouter()
  const [ready, setReady] = useState(false)
  const [status, setStatus] = useState('Checking your reset link…')
  const [pending, setPending] = useState(false)

  useEffect(() => {
    const supabase = getSupabase()
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY' || session) {
        setReady(true)
        setStatus('')
      }
    })
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setReady(true)
        setStatus('')
      } else {
        setStatus('This reset link is invalid or has expired. Request a new one from the sign-in page.')
      }
    })
    return () => data.subscription.unsubscribe()
  }, [])

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const password = String(form.get('password'))
    if (password !== String(form.get('confirm'))) {
      setStatus('The passwords do not match.')
      return
    }
    setPending(true)
    const { error } = await getSupabase().auth.updateUser({ password })
    setPending(false)
    if (error) {
      setStatus(error.message)
      return
    }
    router.push('/')
  }

  return (
    <main className="flex min-h-svh items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border bg-card p-8 shadow-[0_14px_45px_rgba(22,42,66,.08)]">
        <p className="text-xs font-bold uppercase tracking-[0.15em] text-eyebrow">Reset password</p>
        <h1 className="mt-3 font-serif text-5xl leading-none tracking-tight">
          Choose a new <em>password</em>
        </h1>
        {ready && (
          <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
            <TextField
              label="New password"
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={6}
              required
            />
            <TextField
              label="Confirm new password"
              name="confirm"
              type="password"
              autoComplete="new-password"
              minLength={6}
              required
            />
            <button type="submit" disabled={pending} className={primaryButton}>
              Save new password
            </button>
          </form>
        )}
        <p role="status" className="mt-3 min-h-6 text-sm text-muted-foreground">
          {status}
        </p>
        <a href="/admin" className="text-sm text-muted-foreground underline-offset-4 hover:underline">
          Back to sign in
        </a>
      </div>
    </main>
  )
}
