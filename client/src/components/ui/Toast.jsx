import { X, CircleCheck, CircleAlert, Info } from 'lucide-react'
import { useToast } from '@/hooks/useToast'
import { cn } from '@/utils/cn'

const icons = {
  default: Info,
  success: CircleCheck,
  error: CircleAlert,
}

export function ToastViewport() {
  const { toasts, dismiss } = useToast()

  if (toasts.length === 0) return null

  return (
    <div className="fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 sm:bottom-6 sm:right-6">
      {toasts.map((t) => {
        const Icon = icons[t.variant] ?? Info
        return (
          <div
            key={t.id}
            role="status"
            className={cn(
              'animate-slide-up flex items-start gap-3 border bg-ink-2 p-4 shadow-lg',
              t.variant === 'error' ? 'border-status-open' : 'border-line'
            )}
          >
            <Icon
              className={cn(
                'mt-0.5 h-4 w-4 shrink-0',
                t.variant === 'error' && 'text-status-open',
                t.variant === 'success' && 'text-status-resolved'
              )}
            />
            <div className="flex-1 min-w-0">
              {t.title && <p className="text-sm font-semibold text-paper">{t.title}</p>}
              {t.description && <p className="mt-0.5 text-xs text-paper/60">{t.description}</p>}
            </div>
            <button
              onClick={() => dismiss(t.id)}
              aria-label="Dismiss notification"
              className="text-paper/40 hover:text-paper"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
