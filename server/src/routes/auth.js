import { Router } from 'express'
import { validate } from '../middleware/validate.js'
import { authenticate } from '../middleware/authenticate.js'
import { registerSchema, loginSchema } from '../validators/authValidators.js'
import { register, login, logout, getMe } from '../controllers/authController.js'

const router = Router()

router.post('/register', validate({ body: registerSchema }), register)
router.post('/login', validate({ body: loginSchema }), login)
router.post('/logout', logout)
router.get('/me', authenticate, getMe)

export default router
