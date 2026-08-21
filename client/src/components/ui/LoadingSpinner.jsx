import { cn } from '@/utils/cn'

export function LoadingSpinner({ className, label = 'Loading' }) {
  return (
    <div className={cn('flex items-center justify-center gap-3 py-16 text-paper/50', className)} role="status" aria-live="polite">
      <span className="h-4 w-4 animate-spin border-2 border-paper/30 border-t-paper" />
      <span className="text-xs font-semibold uppercase tracking-widest">{label}</span>
    </div>
  )
}

export function SkeletonCard() {
  return (
    <div className="border border-line bg-ink-2 animate-pulse">
      <div className="aspect-[4/3] bg-ink-3" />
      <div className="space-y-3 p-5">
        <div className="h-3 w-1/3 bg-ink-3" />
        <div className="h-4 w-3/4 bg-ink-3" />
        <div className="h-3 w-1/2 bg-ink-3" />
      </div>
    </div>
  )
}
