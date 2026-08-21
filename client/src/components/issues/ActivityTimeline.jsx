import { CircleDot } from 'lucide-react'
import { formatDateTime } from '@/utils/formatDate'
import { STATUS_LABEL } from '@/utils/constants'

function describeUpdate(update) {
  if (update.oldStatus === null) return 'Issue submitted'
  if (update.oldStatus !== update.newStatus) {
    return `Status changed to ${STATUS_LABEL[update.newStatus] ?? update.newStatus}`
  }
  return `Update from ${update.changedByName}`
}

export function ActivityTimeline({ updates }) {
  if (!updates?.length) return null

  return (
    <ol className="relative flex flex-col gap-8 pl-6">
      <div className="absolute bottom-2 left-[5px] top-2 w-px bg-line" aria-hidden="true" />
      {updates.map((update) => (
        <li key={update.id} className="relative">
          <CircleDot className="absolute -left-6 top-0.5 h-3 w-3 text-paper" strokeWidth={2.5} />
          <p className="text-sm font-semibold uppercase tracking-wide text-paper">
            {describeUpdate(update)}
          </p>
          {update.note && <p className="mt-1 text-sm text-paper/60">{update.note}</p>}
          <p className="mt-1.5 text-xs text-paper/40">
            {update.changedByName} &middot; {formatDateTime(update.createdAt)}
          </p>
        </li>
      ))}
    </ol>
  )
}
