import { useEffect, useState, useCallback } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, MapPin, User, Calendar, Pencil, Trash2, ImageOff } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/hooks/useToast'
import { getIssueById, deleteIssue } from '@/services/issuesService'
import * as adminService from '@/services/adminService'
import { StatusBadge, PriorityBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Select, Textarea, Field } from '@/components/ui/Input'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { ActivityTimeline } from '@/components/issues/ActivityTimeline'
import { formatDate } from '@/utils/formatDate'
import { STATUSES, PRIORITIES } from '@/utils/constants'

export function IssueDetails() {
  const { id } = useParams()
  const { user, isAdmin } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()

  const [issue, setIssue] = useState(null)
  const [imageFailed, setImageFailed] = useState(false)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [note, setNote] = useState('')
  const [savingNote, setSavingNote] = useState(false)
  const [adminBusy, setAdminBusy] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const issueData = await getIssueById(id)
      setIssue(issueData)
      setImageFailed(false)
    } catch (err) {
      if (err.status === 404) setNotFound(true)
      else toast({ title: 'Could not load issue', description: err.message, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }, [id, toast])

  useEffect(() => {
    load()
  }, [load])

  async function handleDelete() {
    setDeleting(true)
    try {
      await deleteIssue(id)
      toast({ title: 'Issue deleted', variant: 'success' })
      navigate('/dashboard')
    } catch (err) {
      toast({ title: 'Could not delete issue', description: err.message, variant: 'error' })
      setDeleting(false)
      setDeleteOpen(false)
    }
  }

  async function handleStatusChange(newStatus) {
    if (newStatus === issue.status) return
    setAdminBusy(true)
    try {
      await adminService.updateStatus(id, newStatus, note)
      setNote('')
      await load()
      toast({ title: 'Status updated', variant: 'success' })
    } catch (err) {
      toast({ title: 'Could not update status', description: err.message, variant: 'error' })
    } finally {
      setAdminBusy(false)
    }
  }

  async function handlePriorityChange(newPriority) {
    if (newPriority === issue.priority) return
    setAdminBusy(true)
    try {
      await adminService.updatePriority(id, newPriority)
      await load()
      toast({ title: 'Priority updated', variant: 'success' })
    } catch (err) {
      toast({ title: 'Could not update priority', description: err.message, variant: 'error' })
    } finally {
      setAdminBusy(false)
    }
  }

  async function handleAddNote(e) {
    e.preventDefault()
    if (!note.trim()) return
    setSavingNote(true)
    try {
      await adminService.addNote(id, note)
      setNote('')
      await load()
      toast({ title: 'Note added', variant: 'success' })
    } catch (err) {
      toast({ title: 'Could not add note', description: err.message, variant: 'error' })
    } finally {
      setSavingNote(false)
    }
  }

  if (loading) return <LoadingSpinner label="Loading issue" />

  if (notFound) {
    return (
      <div className="py-20 text-center">
        <h1 className="font-display text-5xl">Issue Not Found</h1>
        <p className="mt-3 text-paper/50">This report doesn’t exist or may have been deleted.</p>
        <Button as={Link} to="/dashboard" className="mt-8">
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Button>
      </div>
    )
  }

  const isOwner = issue.userId === user.id
  const canModify = isOwner && issue.status === 'OPEN'

  return (
    <div className="mx-auto max-w-5xl">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-paper/50 hover:text-paper"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back
      </button>

      <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <div className="aspect-[4/3] w-full overflow-hidden border border-line bg-ink-2">
            {issue.imageUrl && !imageFailed ? (
              <img
                src={issue.imageUrl}
                alt={issue.title}
                className="h-full w-full object-cover"
                onError={() => setImageFailed(true)}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-paper/20">
                <ImageOff className="h-10 w-10" strokeWidth={1.5} />
              </div>
            )}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <StatusBadge status={issue.status} />
            <PriorityBadge priority={issue.priority} />
            <span className="text-xs uppercase tracking-widest text-paper/40">{issue.categoryName}</span>
          </div>

          <h1 className="mt-4 font-display text-4xl sm:text-5xl">{issue.title}</h1>

          <p className="mt-6 whitespace-pre-line text-sm leading-relaxed text-paper/70">{issue.description}</p>

          <dl className="mt-8 grid grid-cols-1 gap-4 border-t border-line pt-6 text-sm sm:grid-cols-2">
            <div className="flex items-center gap-2 text-paper/60">
              <MapPin className="h-4 w-4 shrink-0" />
              <span>{issue.location}</span>
            </div>
            <div className="flex items-center gap-2 text-paper/60">
              <User className="h-4 w-4 shrink-0" />
              <span>{issue.reporterName}</span>
            </div>
            <div className="flex items-center gap-2 text-paper/60">
              <Calendar className="h-4 w-4 shrink-0" />
              <span>Created {formatDate(issue.createdAt)}</span>
            </div>
            <div className="flex items-center gap-2 text-paper/60">
              <Calendar className="h-4 w-4 shrink-0" />
              <span>Updated {formatDate(issue.updatedAt)}</span>
            </div>
          </dl>

          {canModify && (
            <div className="mt-8 flex gap-3">
              <Button as={Link} to={`/issues/${issue.id}/edit`} variant="secondary">
                <Pencil className="h-4 w-4" />
                Edit Issue
              </Button>
              <Button variant="danger" onClick={() => setDeleteOpen(true)}>
                <Trash2 className="h-4 w-4" />
                Delete Issue
              </Button>
            </div>
          )}

          {isAdmin && (
            <div className="mt-8 border border-line bg-ink-2 p-6">
              <h2 className="text-xs font-semibold uppercase tracking-widest text-paper/60">Admin Controls</h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Status" htmlFor="status-select">
                  <Select id="status-select" value={issue.status} onChange={(e) => handleStatusChange(e.target.value)} disabled={adminBusy}>
                    {STATUSES.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </Select>
                </Field>
                <Field label="Priority" htmlFor="priority-select">
                  <Select id="priority-select" value={issue.priority} onChange={(e) => handlePriorityChange(e.target.value)} disabled={adminBusy}>
                    {PRIORITIES.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </Select>
                </Field>
              </div>

              <form onSubmit={handleAddNote} className="mt-6">
                <Field label="Add Resolution Note" htmlFor="note">
                  <Textarea
                    id="note"
                    rows={3}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Add context for this update — used automatically if you also change status."
                  />
                </Field>
                <Button type="submit" size="sm" className="mt-3" disabled={savingNote || !note.trim()}>
                  {savingNote ? 'Saving…' : 'Add Note'}
                </Button>
              </form>
            </div>
          )}
        </div>

        <div className="lg:col-span-2">
          <h2 className="font-display text-2xl">Activity</h2>
          <div className="mt-6">
            <ActivityTimeline updates={issue.updates ?? []} />
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={deleteOpen}
        title="Delete This Issue?"
        description="This will permanently remove the report and its activity history. This cannot be undone."
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteOpen(false)}
      />
    </div>
  )
}
