// Authorization check — the shape this stays in permanently. It only reads
// req.user.role, so swapping devAuth.js for real JWT auth requires no change
// here: whatever sets req.user just needs to keep the same { role } field.
import { ApiError } from '../utils/ApiError.js'

export function requireAdmin(req, res, next) {
  if (!req.user) return next(ApiError.unauthorized())
  if (req.user.role !== 'ADMIN') return next(ApiError.forbidden('Admin access required.'))
  next()
}
