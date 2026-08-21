import { Router } from 'express'
import { validate } from '../middleware/validate.js'
import { authenticate } from '../middleware/authenticate.js'
import { upload } from '../middleware/upload.js'
import { idParamSchema, createIssueSchema, updateIssueSchema, issueQuerySchema } from '../validators/issueValidators.js'
import { getIssues, getIssue, createIssue, updateIssue, deleteIssue } from '../controllers/issueController.js'

const router = Router()

router.use(authenticate)

router.get('/', validate({ query: issueQuerySchema }), getIssues)
router.get('/:id', validate({ params: idParamSchema }), getIssue)
// multer runs first so it can parse the optional "image" file out of the
// multipart body into req.file, leaving the remaining text fields in
// req.body for the zod schema to validate as before.
router.post('/', upload.single('image'), validate({ body: createIssueSchema }), createIssue)
router.put('/:id', upload.single('image'), validate({ params: idParamSchema, body: updateIssueSchema }), updateIssue)
router.delete('/:id', validate({ params: idParamSchema }), deleteIssue)

export default router
