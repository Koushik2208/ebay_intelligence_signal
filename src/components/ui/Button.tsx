import type { ButtonHTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'primary' | 'ghost' | 'danger'
  size?: 'sm' | 'md'
}

export function Button({
  variant = 'default',
  size = 'md',
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 rounded-lg font-semibold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#315efb]/40',
        size === 'sm' ? 'px-2.5 py-1.5 text-xs' : 'px-3.5 py-2 text-xs',
        variant === 'default' &&
          'border border-[#e2e8f0] bg-white text-[#334155] hover:bg-[#f8fafc] hover:border-[#cbd5e1]',
        variant === 'primary' &&
          'border border-[#315efb] bg-[#315efb] text-white hover:bg-[#254ee0]',
        variant === 'ghost' &&
          'border border-transparent bg-transparent text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#172033]',
        variant === 'danger' &&
          'border border-[#fecdd3] bg-[#fff1f2] text-[#be123c] hover:bg-[#ffe4e6]',
        className,
      )}
      {...props}
    />
  )
}
