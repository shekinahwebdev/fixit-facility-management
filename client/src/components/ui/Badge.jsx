import { cn } from '@/utils/cn'
import { STATUS_LABEL, PRIORITY_LABEL } from '@/utils/constants'

const statusDot = {
  OPEN: 'bg-status-open',
  IN_PROGRESS: 'bg-status-progress',
  RESOLVED: 'bg-status-resolved',
}

export function StatusBadge({ status, className }) {
  return (
    <span className={cn('inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest', className)}>
      <span className={cn('h-1.5 w-1.5 rounded-full', statusDot[status])} />
      {STATUS_LABEL[status] ?? status}
    </span>
  )
}

const priorityStyle = {
  LOW: 'text-paper/50 border-paper/20',
  MEDIUM: 'text-paper/70 border-paper/30',
  HIGH: 'text-amber-200 border-amber-200/40',
  URGENT: 'text-status-open border-status-open/50',
}

export function PriorityBadge({ priority, className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest',
        priorityStyle[priority],
        className
      )}
    >
      {PRIORITY_LABEL[priority] ?? priority}
    </span>
  )
}
