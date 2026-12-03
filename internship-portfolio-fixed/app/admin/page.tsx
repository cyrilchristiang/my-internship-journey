import type { Metadata } from 'next'
import { SignInForm } from '@/components/portfolio/sign-in-form'

export const metadata: Metadata = {
  title: 'Admin sign in · My Internship Journey',
  robots: { index: false },
}

export default function AdminPage() {
  return <SignInForm />
}
