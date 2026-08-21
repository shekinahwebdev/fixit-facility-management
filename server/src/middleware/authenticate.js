import { prisma } from '../config/prisma.js'
import { ApiError } from '../utils/ApiError.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { verifyToken, TOKEN_COOKIE_NAME } from '../utils/jwt.js'

const safeUserSelect = { id: true, name: true, email: true, role: true }

export const authenticate = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.[TOKEN_COOKIE_NAME]
  if (!token) throw ApiError.unauthorized('You must be signed in to do that.')

  let payload
  try {
    payload = verifyToken(token)
  } catch {
    throw ApiError.unauthorized('Your session has expired. Please sign in again.')
  }

  // Looked up fresh on every request rather than trusted from the token —
  // this way a deleted account is rejected immediately, and role changes
  // (if ever added) take effect without waiting for the token to expire.
  const user = await prisma.user.findUnique({ where: { id: payload.sub }, select: safeUserSelect })
  if (!user) throw ApiError.unauthorized('Your session is no longer valid.')

  req.user = user
  next()
})
