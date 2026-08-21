import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { getStats } from '@/services/adminService'
import { useToast } from '@/hooks/useToast'
import { StatCard } from '@/components/ui/StatCard'
import { StatusBadge, PriorityBadge } from '@/components/ui/Badge'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { formatDate, timeAgo } from '@/utils/formatDate'
import { Button } from '@/components/ui/Button'
import { STATUS_LABEL } from '@/utils/constants'

function describeActivity(update) {
  if (update.oldStatus === null) return 'submitted'
  if (update.oldStatus !== update.newStatus) return `moved to ${STATUS_LABEL[update.newStatus]}`
  return 'updated'
}

export function AdminDashboard() {
  const { toast } = useToast()
  const [stats, setStats] = useState(null)

  useEffect(() => {
    getStats()
      .then(setStats)
      .catch((err) => {
        toast({ title: 'Could not load facility data', description: err.message, variant: 'error' })
      })
  }, [toast])

  if (!stats) return <LoadingSpinner label="Loading facility data" />

  const maxCategory = Math.max(...stats.categoryBreakdown.map((c) => c.count), 1)

  return (
    <div className="flex flex-col gap-12">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-paper/50">Administrator Overview</p>
          <h1 className="mt-2 font-display text-6xl sm:text-7xl">Facility Control</h1>
        </div>
        <Button as={Link} to="/admin/issues" size="lg" className="w-full sm:w-auto">
          Manage Issues
          <ArrowUpRight className="h-4 w-4" />
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-px bg-line sm:grid-cols-3 lg:grid-cols-5 sm:gap-4 sm:bg-transparent">
        <StatCard label="Total Issues" value={stats.total} />
        <StatCard label="Open" value={stats.open} accent="text-status-open" />
        <StatCard label="In Progress" value={stats.inProgress} accent="text-status-progress" />
        <StatCard label="Resolved" value={stats.resolved} accent="text-status-resolved" />
        <StatCard label="Urgent" value={stats.urgent} accent="text-status-open" className="col-span-2 sm:col-span-1" />
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-3xl">Recent Issues</h2>
            <Link to="/admin/issues" className="text-xs font-semibold uppercase tracking-widest text-paper/50 hover:text-paper">
              View All
            </Link>
          </div>
          <div className="mt-6 flex flex-col divide-y divide-line border-y border-line">
            {stats.recentIssues.map((issue) => (
              <Link
                key={issue.id}
                to={`/issues/${issue.id}`}
                className="flex flex-col gap-2 py-4 transition-colors hover:bg-ink-2 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">{issue.title}</p>
                  <p className="mt-1 text-xs text-paper/40">{issue.categoryName} &middot; {issue.location}</p>
                </div>
                <div className="flex shrink-0 items-center gap-4">
                  <PriorityBadge priority={issue.priority} />
                  <StatusBadge status={issue.status} />
                  <span className="hidden text-xs text-paper/40 sm:inline">{formatDate(issue.createdAt)}</span>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-10">
            <h2 className="font-display text-3xl">Recently Resolved</h2>
            <div className="mt-6 flex flex-col divide-y divide-line border-y border-line">
              {stats.recentlyResolved.length === 0 ? (
                <p className="py-6 text-sm text-paper/40">No resolved issues yet.</p>
              ) : (
                stats.recentlyResolved.map((issue) => (
                  <Link
                    key={issue.id}
                    to={`/issues/${issue.id}`}
                    className="flex items-center justify-between gap-4 py-4 transition-colors hover:bg-ink-2"
                  >
                    <p className="truncate font-medium">{issue.title}</p>
                    <span className="shrink-0 text-xs text-paper/40">{formatDate(issue.updatedAt)}</span>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-10">
          <div>
            <h2 className="font-display text-3xl">By Category</h2>
            <div className="mt-6 flex flex-col gap-4">
              {stats.categoryBreakdown.map((cat) => (
                <div key={cat.id}>
                  <div className="flex items-center justify-between text-xs uppercase tracking-widest text-paper/60">
                    <span>{cat.name}</span>
                    <span>{cat.count}</span>
                  </div>
                  <div className="mt-2 h-1.5 w-full bg-ink-2">
                    <div
                      className="h-full bg-paper"
                      style={{ width: `${(cat.count / maxCategory) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="font-display text-3xl">Recent Activity</h2>
            <ul className="mt-6 flex flex-col gap-5">
              {stats.recentActivity.map((activity) => (
                <li key={activity.id} className="text-sm">
                  <p className="text-paper/80">
                    <span className="font-semibold">{activity.changedByName}</span>{' '}
                    {describeActivity(activity)}{' '}
                    <span className="text-paper/50">&ldquo;{activity.issueTitle}&rdquo;</span>
                  </p>
                  <p className="mt-1 text-xs text-paper/40">{timeAgo(activity.createdAt)}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
