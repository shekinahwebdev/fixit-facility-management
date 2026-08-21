import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Plus, Inbox } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/hooks/useToast'
import { getIssues, getMyStats } from '@/services/issuesService'
import { StatCard } from '@/components/ui/StatCard'
import { IssueCard } from '@/components/issues/IssueCard'
import { Button } from '@/components/ui/Button'
import { Input, Select } from '@/components/ui/Input'
import { EmptyState } from '@/components/ui/EmptyState'
import { SkeletonCard } from '@/components/ui/LoadingSpinner'
import { STATUSES } from '@/utils/constants'

export function UserDashboard() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [issues, setIssues] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    Promise.all([
      getIssues({ search, status: status || undefined, sort: 'newest' }),
      getMyStats(),
    ])
      .then(([{ issues: issueList }, statData]) => {
        if (!active) return
        setIssues(issueList)
        setStats(statData)
      })
      .catch((err) => {
        if (!active) return
        toast({ title: 'Could not load your reports', description: err.message, variant: 'error' })
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [search, status, toast])

  const hasFilters = search || status

  return (
    <div className="flex flex-col gap-12">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-paper/50">
            Welcome back, {user.name.split(' ')[0]}
          </p>
          <h1 className="mt-2 font-display text-6xl sm:text-7xl">Your Reports</h1>
        </div>
        <Button as={Link} to="/issues/new" size="lg" className="w-full sm:w-auto">
          <Plus className="h-4 w-4" />
          New Issue
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-px bg-line sm:gap-4 sm:bg-transparent">
        <StatCard label="Open" value={stats?.open ?? '—'} accent="text-status-open" />
        <StatCard label="In Progress" value={stats?.inProgress ?? '—'} accent="text-status-progress" />
        <StatCard label="Resolved" value={stats?.resolved ?? '—'} accent="text-status-resolved" />
      </div>

      <div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-display text-3xl">All Issues</h2>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-paper/40" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search your reports…"
                className="pl-9 sm:w-64"
                aria-label="Search your reports"
              />
            </div>
            <Select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status" className="sm:w-48">
              <option value="">All Statuses</option>
              {STATUSES.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </Select>
          </div>
        </div>

        <div className="mt-8">
          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : issues.length === 0 ? (
            <EmptyState
              icon={Inbox}
              title={hasFilters ? 'No matching issues' : 'No reports yet'}
              description={
                hasFilters
                  ? 'Try adjusting your search or status filter.'
                  : 'When you report a facility issue, it will show up here so you can track its progress.'
              }
              action={
                !hasFilters && (
                  <Button as={Link} to="/issues/new">
                    <Plus className="h-4 w-4" />
                    Report Your First Issue
                  </Button>
                )
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {issues.map((issue) => (
                <IssueCard key={issue.id} issue={issue} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
