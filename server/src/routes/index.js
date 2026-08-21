import { Router } from 'express'
import healthRoutes from './health.js'
import authRoutes from './auth.js'
import categoryRoutes from './categories.js'
import issueRoutes from './issues.js'
import adminRoutes from './admin.js'

const router = Router()

router.use('/health', healthRoutes)
router.use('/auth', authRoutes)
router.use('/categories', categoryRoutes)
router.use('/issues', issueRoutes)
router.use('/admin', adminRoutes)

export default router
