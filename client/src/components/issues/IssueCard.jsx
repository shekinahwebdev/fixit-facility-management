import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MapPin, ImageOff } from 'lucide-react'
import { StatusBadge, PriorityBadge } from '@/components/ui/Badge'
import { formatDate } from '@/utils/formatDate'
import { cn } from '@/utils/cn'

export function IssueCard({ issue, to, className }) {
  const [imageFailed, setImageFailed] = useState(false)

  return (
    <Link
      to={to ?? `/issues/${issue.id}`}
      className={cn(
        'group flex flex-col border border-line bg-ink-2 transition-colors hover:border-paper/50',
        className
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-ink-3">
        {issue.imageUrl && !imageFailed ? (
          <img
            src={issue.imageUrl}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-paper/20">
            <ImageOff className="h-8 w-8" strokeWidth={1.5} />
          </div>
        )}
        <div className="absolute left-0 top-0 bg-ink/90 px-3 py-1.5 backdrop-blur-sm">
          <StatusBadge status={issue.status} />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-xl leading-none">{issue.title}</h3>
          <PriorityBadge priority={issue.priority} className="shrink-0" />
        </div>

        <div className="flex items-center gap-1.5 text-xs text-paper/50">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{issue.location}</span>
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-line pt-3 text-xs uppercase tracking-wider text-paper/40">
          <span>{issue.categoryName}</span>
          <span>{formatDate(issue.createdAt)}</span>
        </div>
      </div>
    </Link>
  )
}
