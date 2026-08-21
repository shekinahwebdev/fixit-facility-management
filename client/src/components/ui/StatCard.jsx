import { cn } from '@/utils/cn'

export function StatCard({ label, value, accent, className }) {
  return (
    <div className={cn('border border-line p-5 sm:p-6', className)}>
      <p className="text-xs font-semibold uppercase tracking-widest text-paper/50">{label}</p>
      <p className={cn('mt-3 font-display text-5xl sm:text-6xl leading-none', accent)}>{value}</p>
    </div>
  )
}
