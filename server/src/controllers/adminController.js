import { asyncHandler } from '../utils/asyncHandler.js'
import { sendSuccess } from '../utils/apiResponse.js'
import * as issueService from '../services/issueService.js'
import * as statsService from '../services/statsService.js'

export const getAdminIssues = asyncHandler(async (req, res) => {
  const { issues, pagination } = await issueService.listIssues(req.query)
  sendSuccess(res, issues, { pagination })
})

export const getAdminStats = asyncHandler(async (req, res) => {
  const stats = await statsService.getAdminStats()
  sendSuccess(res, stats)
})

export const updateIssueStatus = asyncHandler(async (req, res) => {
  const issue = await issueService.updateIssueStatus(req.params.id, req.body.status, req.user.id, req.body.note)
  sendSuccess(res, issue)
})

export const updateIssuePriority = asyncHandler(async (req, res) => {
  const issue = await issueService.updateIssuePriority(req.params.id, req.body.priority, req.user.id)
  sendSuccess(res, issue)
})

export const addIssueUpdateNote = asyncHandler(async (req, res) => {
  const update = await issueService.addIssueUpdateNote(req.params.id, req.user.id, req.body.note)
  sendSuccess(res, update, {}, 201)
})
