import { useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/hooks/useToast'
import { getIssueById, updateIssue } from '@/services/issuesService'
import { getCategories } from '@/services/categoriesService'
import { Field, Input, Textarea, Select } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { ImageUpload } from '@/components/issues/ImageUpload'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { PRIORITIES } from '@/utils/constants'

export function EditIssue() {
  const { id } = useParams()
  const { user } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()

  const [loading, setLoading] = useState(true)
  const [blocked, setBlocked] = useState(false)
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState(null)
  const [imageFile, setImageFile] = useState(null)
  const [removeImage, setRemoveImage] = useState(false)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [imageError, setImageError] = useState(null)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')

  useEffect(() => {
    let active = true

    Promise.all([getIssueById(id), getCategories()])
      .then(([issue, categoryList]) => {
        if (!active) return
        if (issue.userId !== user.id || issue.status !== 'OPEN') {
          setBlocked(true)
          return
        }
        setCategories(categoryList)
        setForm({
          title: issue.title,
          description: issue.description,
          categoryId: issue.categoryId,
          location: issue.location,
          priority: issue.priority,
        })
        setPreviewUrl(issue.imageUrl)
      })
      .catch(() => {
        if (active) setBlocked(true)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [id, user.id])

  // Revoke local blob preview URLs (never the initial signed S3 URL) on
  // replacement or unmount.
  useEffect(() => {
    return () => {
      if (previewUrl?.startsWith('blob:')) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  function handleImageChange(file, error) {
    setImageError(error)
    setImageFile(file)
    if (file) {
      setPreviewUrl(URL.createObjectURL(file))
      setRemoveImage(false)
    } else {
      // Cleared with no replacement chosen — this is "remove the existing
      // image" if there was one; harmless if there wasn't.
      setPreviewUrl(null)
      setRemoveImage(true)
    }
  }

  function validate() {
    const next = {}
    if (!form.title.trim()) next.title = 'Title is required.'
    if (!form.description.trim()) next.description = 'Description is required.'
    else if (form.description.trim().length < 10) next.description = 'Add a bit more detail (10+ characters).'
    if (!form.categoryId) next.categoryId = 'Select a category.'
    if (!form.location.trim()) next.location = 'Location is required.'
    if (!form.priority) next.priority = 'Select a priority.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setFormError('')
    if (!validate()) return

    setSubmitting(true)
    try {
      const issue = await updateIssue(id, { ...form, imageFile, removeImage })
      toast({ title: 'Issue updated', variant: 'success' })
      navigate(`/issues/${issue.id}`)
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <LoadingSpinner label="Loading issue" />

  if (blocked) {
    return (
      <div className="py-20 text-center">
        <h1 className="font-display text-5xl">Can’t Edit This Issue</h1>
        <p className="mt-3 text-paper/50">
          You can only edit your own reports while they’re still Open.
        </p>
        <Button as={Link} to="/dashboard" className="mt-8">
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl">
      <p className="text-xs font-semibold uppercase tracking-widest text-paper/50">Editing Report</p>
      <h1 className="mt-2 font-display text-6xl sm:text-7xl">Edit Issue</h1>

      <form onSubmit={handleSubmit} noValidate className="mt-10 flex flex-col gap-6">
        <Field label="Issue Title" htmlFor="title" error={errors.title} required>
          <Input id="title" value={form.title} onChange={(e) => update('title', e.target.value)} error={errors.title} />
        </Field>

        <Field label="Description" htmlFor="description" error={errors.description} required>
          <Textarea id="description" rows={5} value={form.description} onChange={(e) => update('description', e.target.value)} error={errors.description} />
        </Field>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <Field label="Category" htmlFor="categoryId" error={errors.categoryId} required>
            <Select id="categoryId" value={form.categoryId} onChange={(e) => update('categoryId', e.target.value)} error={errors.categoryId}>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
          </Field>

          <Field label="Priority" htmlFor="priority" error={errors.priority} required>
            <Select id="priority" value={form.priority} onChange={(e) => update('priority', e.target.value)} error={errors.priority}>
              {PRIORITIES.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </Select>
          </Field>
        </div>

        <Field label="Location" htmlFor="location" error={errors.location} required>
          <Input id="location" value={form.location} onChange={(e) => update('location', e.target.value)} error={errors.location} />
        </Field>

        <Field label="Photo (optional)" htmlFor="image">
          <ImageUpload previewUrl={previewUrl} onChange={handleImageChange} error={imageError} />
        </Field>

        {formError && (
          <p role="alert" className="border border-status-open bg-status-open/10 px-4 py-3 text-sm text-status-open">
            {formError}
          </p>
        )}

        <div className="mt-2 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button type="button" variant="ghost" onClick={() => navigate(-1)} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" size="lg" disabled={submitting}>
            {submitting ? 'Saving…' : 'Save Changes'}
          </Button>
        </div>
      </form>
    </div>
  )
}
