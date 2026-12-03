import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'secondary' | 'danger' | 'warning' | 'success' | 'info'
}

export function Badge({
  variant = 'default',
  className,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold leading-tight whitespace-nowrap',
        variant === 'default' && 'bg-[#f1f5f9] text-[#475569]',
        variant === 'secondary' && 'bg-[#e2e8f0]/70 text-[#334155]',
        variant === 'danger' && 'bg-[#fff0f1] text-[#c23d4b]',
        variant === 'warning' && 'bg-[#fff3e2] text-[#a96c0c]',
        variant === 'success' && 'bg-[#eaf8f2] text-[#12835d]',
        variant === 'info' && 'bg-[#eef2ff] text-[#315efb]',
        className,
      )}
      {...props}
    />
  )
}
