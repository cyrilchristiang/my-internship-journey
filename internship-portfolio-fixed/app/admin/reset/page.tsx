import type { Metadata } from 'next'
import { ResetPasswordForm } from '@/components/portfolio/reset-password-form'

export const metadata: Metadata = {
  title: 'Reset password · My Internship Journey',
  robots: { index: false },
}

export default function ResetPasswordPage() {
  return <ResetPasswordForm />
}
