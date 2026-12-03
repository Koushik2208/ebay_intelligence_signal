import { useEffect, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { Button } from './Button'

interface DrawerProps {
  open: boolean
  onClose: () => void
  eyebrow?: string
  title: string
  children: ReactNode
  footer?: ReactNode
}

export function Drawer({
  open,
  onClose,
  eyebrow,
  title,
  children,
  footer,
}: DrawerProps) {
  useEffect(() => {
    if (!open) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-[#0d182b]/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="flex h-full w-full max-w-[540px] flex-col bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#e6eaf1] px-6 py-5">
          <div className="min-w-0">
            {eyebrow && (
              <div className="text-[11px] font-bold tracking-wider text-[#315efb] uppercase">
                {eyebrow}
              </div>
            )}
            <h2 className="mt-1 text-lg font-bold leading-snug text-[#172033]">
              {title}
            </h2>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            aria-label="Close drawer"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 text-sm text-[#475569]">
          {children}
        </div>

        {footer && (
          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#e6eaf1] bg-[#f8fafc] px-6 py-4">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}
