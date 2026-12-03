import { CheckCircle2 } from 'lucide-react'

interface ToastProps {
  message: string | null
}

export function Toast({ message }: ToastProps) {
  if (!message) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-6 bottom-6 z-50 flex items-center gap-2.5 rounded-xl bg-[#101b31] px-4 py-3 text-xs font-medium text-white shadow-xl"
    >
      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#34d399]" />
      <span>{message}</span>
    </div>
  )
}
