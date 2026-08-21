// Real API-backed service for the admin-only surface
// (GET/PATCH/POST /api/admin/*). The backend rejects non-admin callers with
// 403 regardless of what the frontend shows, so this file doesn't need to
// duplicate that check.

import { api } from './api'
import { MAX_PAGE_LIMIT } from './issuesService'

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
  const res = await api.get('/admin/issues', { params: buildParams(filters) })
  return {
    issues: res.data.data.map(normalizeIssue),
    pagination: res.data.pagination,
  }
}

export async function getStats() {
  const res = await api.get('/admin/stats')
  const stats = res.data.data
  return {
    ...stats,
    recentIssues: stats.recentIssues.map(normalizeIssue),
    recentlyResolved: stats.recentlyResolved.map(normalizeIssue),
  }
}

export async function updateStatus(id, status, note) {
  const res = await api.patch(`/admin/issues/${id}/status`, { status, note: note?.trim() || undefined })
  return normalizeIssue(res.data.data)
}

export async function updatePriority(id, priority) {
  const res = await api.patch(`/admin/issues/${id}/priority`, { priority })
  return normalizeIssue(res.data.data)
}

export async function addNote(id, note) {
  const res = await api.post(`/admin/issues/${id}/updates`, { note })
  return normalizeUpdate(res.data.data)
}
