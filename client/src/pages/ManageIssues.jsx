import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, ChevronLeft, ChevronRight, ClipboardX } from 'lucide-react'
import { getIssues } from '@/services/adminService'
import { getCategories } from '@/services/categoriesService'
import { useToast } from '@/hooks/useToast'
import { Input, Select } from '@/components/ui/Input'
import { StatusBadge, PriorityBadge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { formatDate } from '@/utils/formatDate'
import { PRIORITIES, STATUSES } from '@/utils/constants'

const PAGE_SIZE = 8

export function ManageIssues() {
  const { toast } = useToast()
  const [issues, setIssues] = useState([])
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 })
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [category, setCategory] = useState('')
  const [priority, setPriority] = useState('')
  const [sort, setSort] = useState('newest')
  const [page, setPage] = useState(1)

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => {})
  }, [])

  useEffect(() => {
    setPage(1)
  }, [search, status, category, priority, sort])

  useEffect(() => {
    let active = true
    setLoading(true)
    getIssues({
      search,
      status: status || undefined,
      category: category || undefined,
      priority: priority || undefined,
      sort,
      page,
      limit: PAGE_SIZE,
    })
      .then(({ issues: results, pagination: meta }) => {
        if (!active) return
        setIssues(results)
        setPagination(meta)
      })
      .catch((err) => {
        if (!active) return
        toast({ title: 'Could not load issues', description: err.message, variant: 'error' })
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [search, status, category, priority, sort, page, toast])

  const hasFilters = search || status || category || priority

  function clearFilters() {
    setSearch('')
    setStatus('')
    setCategory('')
    setPriority('')
  }

  return (
    <div className="flex flex-col gap-10">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-paper/50">Administrator</p>
        <h1 className="mt-2 font-display text-6xl sm:text-7xl">Manage Issues</h1>
      </div>

      <div className="flex flex-col gap-3 border border-line bg-ink-2 p-4 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="relative flex-1 sm:min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-paper/40" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search issues…" className="pl-9" aria-label="Search issues" />
        </div>
        <Select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status" className="sm:w-44">
          <option value="">All Statuses</option>
          {STATUSES.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </Select>
        <Select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category" className="sm:w-44">
          <option value="">All Categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </Select>
        <Select value={priority} onChange={(e) => setPriority(e.target.value)} aria-label="Filter by priority" className="sm:w-44">
          <option value="">All Priorities</option>
          {PRIORITIES.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </Select>
        <Select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort issues" className="sm:w-44">
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="priority">Priority</option>
        </Select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading issues" />
      ) : issues.length === 0 ? (
        <EmptyState
          icon={ClipboardX}
          title="No issues found"
          description="Try adjusting your filters to see more results."
          action={
            hasFilters && (
              <button onClick={clearFilters} className="text-xs font-semibold uppercase tracking-widest text-paper underline underline-offset-4">
                Clear all filters
              </button>
            )
          }
        />
      ) : (
        <>
          <div className="overflow-x-auto border border-line">
            <table className="w-full min-w-[860px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs font-semibold uppercase tracking-widest text-paper/50">
                  <th className="px-5 py-4">Issue</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Priority</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Reported</th>
                  <th className="px-5 py-4">Reporter</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {issues.map((issue) => (
                  <tr key={issue.id} className="transition-colors hover:bg-ink-2">
                    <td className="max-w-[280px] px-5 py-4">
                      <Link to={`/issues/${issue.id}`} className="font-medium hover:underline">
                        {issue.title}
                      </Link>
                      <p className="mt-1 truncate text-xs text-paper/40">{issue.location}</p>
                    </td>
                    <td className="px-5 py-4 text-paper/60">{issue.categoryName}</td>
                    <td className="px-5 py-4"><PriorityBadge priority={issue.priority} /></td>
                    <td className="px-5 py-4"><StatusBadge status={issue.status} /></td>
                    <td className="px-5 py-4 text-paper/60">{formatDate(issue.createdAt)}</td>
                    <td className="px-5 py-4 text-paper/60">{issue.reporterName}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pagination.pages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase tracking-widest text-paper/40">
                Page {pagination.page} of {pagination.pages} &middot; {pagination.total} issues
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={pagination.page === 1}
                  aria-label="Previous page"
                  className="flex h-9 w-9 items-center justify-center border border-line disabled:opacity-30"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
                  disabled={pagination.page === pagination.pages}
                  aria-label="Next page"
                  className="flex h-9 w-9 items-center justify-center border border-line disabled:opacity-30"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
