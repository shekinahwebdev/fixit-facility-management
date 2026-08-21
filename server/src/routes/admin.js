import { Router } from 'express'
import { validate } from '../middleware/validate.js'
import { authenticate } from '../middleware/authenticate.js'
import { requireAdmin } from '../middleware/requireAdmin.js'
import {
  idParamSchema,
  issueQuerySchema,
  updateStatusSchema,
  updatePrioritySchema,
  addUpdateNoteSchema,
} from '../validators/issueValidators.js'
import {
  getAdminIssues,
  getAdminStats,
  updateIssueStatus,
  updateIssuePriority,
  addIssueUpdateNote,
} from '../controllers/adminController.js'

const router = Router()

router.use(authenticate, requireAdmin)

router.get('/stats', getAdminStats)
router.get('/issues', validate({ query: issueQuerySchema }), getAdminIssues)
router.patch('/issues/:id/status', validate({ params: idParamSchema, body: updateStatusSchema }), updateIssueStatus)
router.patch('/issues/:id/priority', validate({ params: idParamSchema, body: updatePrioritySchema }), updateIssuePriority)
router.post('/issues/:id/updates', validate({ params: idParamSchema, body: addUpdateNoteSchema }), addIssueUpdateNote)

export default router
