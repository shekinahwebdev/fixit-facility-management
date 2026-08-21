// Real API-backed issues service for the authenticated user's own reports
// (GET/POST/PUT/DELETE /api/issues). Ownership scoping and edit/delete
// eligibility are enforced server-side — this file just shapes requests and
// normalizes responses for the existing UI components.

import { api } from './api'

// Must match the backend's issueQuerySchema limit cap (server/src/validators/
// issueValidators.js) — requesting more than this returns a 400.
export const MAX_PAGE_LIMIT = 50

function normalizeUpdate(update) {
  return {
    ...update,
    changedByName: update.changedBy?.name ?? 'System',
  }
}

function normalizeIssue(issue) {
  return {
    ...issue,
    reporterName: issue.reporter?.name ?? 'Unknown',
    reporterEmail: issue.reporter?.email ?? '',
    categoryName: issue.category?.name ?? issue.categoryId,
    updates: issue.updates ? issue.updates.map(normalizeUpdate) : undefined,
  }
}

function buildParams(filters = {}) {
  const params = {}
  if (filters.status) params.status = filters.status
  if (filters.category) params.category = filters.category
  if (filters.priority) params.priority = filters.priority
  if (filters.search?.trim()) params.search = filters.search.trim()
  if (filters.sort) params.sort = filters.sort
  if (filters.page) params.page = filters.page
  if (filters.limit) params.limit = Math.min(filters.limit, MAX_PAGE_LIMIT)
  return params
}

export async function getIssues(filters = {}) {
  const res = await api.get('/issues', { params: buildParams(filters) })
  return {
    issues: res.data.data.map(normalizeIssue),
    pagination: res.data.pagination,
  }
}

// Dashboard status counts are derived from the user's own issues rather than
// a dedicated aggregate endpoint — fine at this scale (a single user's
// reports), but would need a real /api/issues/stats endpoint if a user's
// issue count could exceed this page size.
export async function getMyStats() {
  const { issues } = await getIssues({ limit: MAX_PAGE_LIMIT })
  return {
    total: issues.length,
    open: issues.filter((i) => i.status === 'OPEN').length,
    inProgress: issues.filter((i) => i.status === 'IN_PROGRESS').length,
    resolved: issues.filter((i) => i.status === 'RESOLVED').length,
  }
}

export async function getIssueById(id) {
  const res = await api.get(`/issues/${id}`)
  return normalizeIssue(res.data.data)
}

// FormData, not JSON — the optional image file has to travel as
// multipart/form-data. Axios detects a FormData body and sets the
// multipart Content-Type (with the correct boundary) itself; nothing here
// should set that header manually.
function buildIssueFormData(payload) {
  const formData = new FormData()
  formData.append('title', payload.title)
  formData.append('description', payload.description)
  formData.append('location', payload.location)
  formData.append('categoryId', payload.categoryId)
  formData.append('priority', payload.priority)
  if (payload.imageFile) {
    formData.append('image', payload.imageFile)
  } else if (payload.removeImage) {
    formData.append('removeImage', 'true')
  }
  return formData
}

export async function createIssue(payload) {
  const res = await api.post('/issues', buildIssueFormData(payload))
  return normalizeIssue(res.data.data)
}

export async function updateIssue(id, payload) {
  const res = await api.put(`/issues/${id}`, buildIssueFormData(payload))
  return normalizeIssue(res.data.data)
}

export async function deleteIssue(id) {
  await api.delete(`/issues/${id}`)
  return true
}
