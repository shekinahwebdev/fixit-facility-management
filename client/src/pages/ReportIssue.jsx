import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useToast } from '@/hooks/useToast'
import { createIssue } from '@/services/issuesService'
import { getCategories } from '@/services/categoriesService'
import { Field, Input, Textarea, Select } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { ImageUpload } from '@/components/issues/ImageUpload'
import { PRIORITIES } from '@/utils/constants'

const initialForm = {
  title: '',
  description: '',
  categoryId: '',
  location: '',
  priority: '',
}

export function ReportIssue() {
  const { toast } = useToast()
  const navigate = useNavigate()

  const [categories, setCategories] = useState([])
  const [form, setForm] = useState(initialForm)
  const [imageFile, setImageFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [imageError, setImageError] = useState(null)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch((err) => toast({ title: 'Could not load categories', description: err.message, variant: 'error' }))
  }, [toast])

  // Revoke the previous object URL whenever it's replaced or the page
  // unmounts, so picking several images in a row doesn't leak memory.
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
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
    } else {
      setPreviewUrl(null)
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
      const issue = await createIssue({ ...form, imageFile })
      toast({ title: 'Issue submitted', description: `"${issue.title}" was reported successfully.`, variant: 'success' })
      navigate(`/issues/${issue.id}`)
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <p className="text-xs font-semibold uppercase tracking-widest text-paper/50">New Report</p>
      <h1 className="mt-2 font-display text-6xl sm:text-7xl">Report an Issue</h1>
      <p className="mt-4 text-sm text-paper/60">
        Describe the problem clearly and include a location. Facilities staff will triage and update
        the status as it moves through resolution.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-10 flex flex-col gap-6">
        <Field label="Issue Title" htmlFor="title" error={errors.title} required>
          <Input
            id="title"
            value={form.title}
            onChange={(e) => update('title', e.target.value)}
            error={errors.title}
            placeholder="e.g. Water leak in second-floor restroom"
          />
        </Field>

        <Field label="Description" htmlFor="description" error={errors.description} required>
          <Textarea
            id="description"
            rows={5}
            value={form.description}
            onChange={(e) => update('description', e.target.value)}
            error={errors.description}
            placeholder="What's wrong, where exactly, and anything else relevant to a fix…"
          />
        </Field>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <Field label="Category" htmlFor="categoryId" error={errors.categoryId} required>
            <Select id="categoryId" value={form.categoryId} onChange={(e) => update('categoryId', e.target.value)} error={errors.categoryId}>
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
          </Field>

          <Field label="Priority" htmlFor="priority" error={errors.priority} required>
            <Select id="priority" value={form.priority} onChange={(e) => update('priority', e.target.value)} error={errors.priority}>
              <option value="">Select priority</option>
              {PRIORITIES.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </Select>
          </Field>
        </div>

        <Field label="Location" htmlFor="location" error={errors.location} hint="Building, floor, and room if possible." required>
          <Input
            id="location"
            value={form.location}
            onChange={(e) => update('location', e.target.value)}
            error={errors.location}
            placeholder="e.g. Building A — 2nd Floor Restroom"
          />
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
            {submitting ? 'Submitting…' : 'Submit Report'}
          </Button>
        </div>
      </form>
    </div>
  )
}
