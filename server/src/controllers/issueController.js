import { asyncHandler } from '../utils/asyncHandler.js'
import { sendSuccess, sendCreated } from '../utils/apiResponse.js'
import { ApiError } from '../utils/ApiError.js'
import * as issueService from '../services/issueService.js'

// GET /api/issues — "my issues". Regular users are always scoped to their
// own reports; admins get the full list (the dedicated Manage Issues screen
// uses GET /api/admin/issues, but there's no reason to also restrict this
// endpoint for an admin caller).
export const getIssues = asyncHandler(async (req, res) => {
  const filters = { ...req.query }
  if (req.user.role !== 'ADMIN') {
    filters.userId = req.user.id
  }
  const { issues, pagination } = await issueService.listIssues(filters)
  sendSuccess(res, issues, { pagination })
})

export const getIssue = asyncHandler(async (req, res) => {
  const issue = await issueService.getIssueById(req.params.id)

  // Non-admins can only view their own issues. 404 rather than 403 so a
  // logged-in user can't use this endpoint to discover that some other
  // user's issue id exists.
  if (req.user.role !== 'ADMIN' && issue.userId !== req.user.id) {
    throw ApiError.notFound('Issue not found.')
  }

  sendSuccess(res, issue)
})

export const createIssue = asyncHandler(async (req, res) => {
  // Reporter is always the authenticated user — the request body has no
  // userId field to spoof (createIssueSchema is .strict()). req.file (the
  // optional "image" field) is populated by multer, see middleware/upload.js.
  const issue = await issueService.createIssue(req.body, req.user.id, req.file)
  sendCreated(res, issue)
})

export const updateIssue = asyncHandler(async (req, res) => {
  const existing = await issueService.getIssueById(req.params.id)

  if (existing.userId !== req.user.id) {
    throw ApiError.forbidden('You can only edit your own issues.')
  }
  if (existing.status !== 'OPEN') {
    throw ApiError.forbidden('Only open issues can be edited.')
  }

  // updateIssueSchema is .strict() with no status/userId/imageKey fields, so
  // there is no way for this request body to touch status, reporter,
  // history, or someone else's image. removeImage is pulled out separately
  // since it isn't a column on Issue — it's a signal, not data to persist.
  const { removeImage, ...fields } = req.body
  const issue = await issueService.updateIssue(req.params.id, fields, req.file, removeImage === 'true')
  sendSuccess(res, issue)
})

export const deleteIssue = asyncHandler(async (req, res) => {
  const existing = await issueService.getIssueById(req.params.id)

  if (existing.userId !== req.user.id) {
    throw ApiError.forbidden('You can only delete your own issues.')
  }
  if (existing.status !== 'OPEN') {
    throw ApiError.forbidden('Only open issues can be deleted.')
  }

  await issueService.deleteIssue(req.params.id)
  sendSuccess(res, null, { message: 'Issue deleted.' })
})
