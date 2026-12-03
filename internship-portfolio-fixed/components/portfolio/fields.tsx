import { cn } from '@/lib/utils'

const inputClass =
  'mt-1.5 w-full rounded-lg border border-input bg-card px-3 py-2.5 text-sm font-normal text-foreground focus-visible:outline-2 focus-visible:outline-ring'

type BaseProps = { label: string; className?: string }

export function TextField({
  label,
  className,
  ...props
}: BaseProps & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={cn('block text-sm font-semibold', className)}>
      {label}
      <input className={inputClass} {...props} />
    </label>
  )
}

export function TextAreaField({
  label,
  className,
  ...props
}: BaseProps & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <label className={cn('block text-sm font-semibold', className)}>
      {label}
      <textarea className={cn(inputClass, 'min-h-24 resize-y')} {...props} />
    </label>
  )
}

export const pillButton =
  'inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium transition-colors disabled:opacity-60'
export const primaryButton = cn(pillButton, 'bg-primary text-primary-foreground hover:bg-primary/90')
export const outlineButton = cn(pillButton, 'border bg-card text-foreground hover:bg-muted')
export const dangerButton = cn(pillButton, 'bg-destructive text-white hover:bg-destructive/90')
