'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { getSupabase } from '@/lib/supabase'
import { primaryButton, TextField } from './fields'

export function SignInForm() {
  const router = useRouter()
  const [status, setStatus] = useState('')
  const [pending, setPending] = useState(false)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    setPending(true)
    setStatus('Signing in…')
    const { error } = await getSupabase().auth.signInWithPassword({
      email: String(form.get('email')),
      password: String(form.get('password')),
    })
    setPending(false)
    setStatus(error ? error.message : '')
    if (!error) router.push('/')
  }

  async function onForgotPassword(e: React.MouseEvent<HTMLButtonElement>) {
    const email = String(new FormData(e.currentTarget.form!).get('email') ?? '').trim()
    if (!email) {
      setStatus('Enter your email above first, then click "Forgot password?".')
      return
    }
    setPending(true)
    const { error } = await getSupabase().auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/admin/reset`,
    })
    setPending(false)
    setStatus(
      error
        ? error.message
        : 'If that account exists, a password reset link is on its way. Check your inbox and spam folder.',
    )
  }

  return (
    <main className="flex min-h-svh items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border bg-card p-8 shadow-[0_14px_45px_rgba(22,42,66,.08)]">
        <p className="text-xs font-bold uppercase tracking-[0.15em] text-eyebrow">
          Admin sign in
        </p>
        <h1 className="mt-3 font-serif text-5xl leading-none tracking-tight">
          My Internship <em>Journey</em>
        </h1>
        <p className="mt-4 text-muted-foreground">
          Sign in to add or edit reports and photos.
        </p>
        <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
          <TextField label="Email" name="email" type="email" autoComplete="username" required />
          <TextField
            label="Password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
          <button type="submit" disabled={pending} className={primaryButton}>
            Sign in
          </button>
          <button
            type="button"
            onClick={onForgotPassword}
            disabled={pending}
            className="self-start text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground disabled:opacity-50"
          >
            Forgot password?
          </button>
        </form>
        <p role="status" className="mt-3 min-h-6 text-sm text-destructive">
          {status}
        </p>
        <a href="/" className="text-sm text-muted-foreground underline-offset-4 hover:underline">
          Back to the portfolio
        </a>
      </div>
    </main>
  )
}
