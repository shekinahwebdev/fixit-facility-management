import bcrypt from 'bcrypt'
import { prisma } from '../config/prisma.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { sendSuccess, sendCreated } from '../utils/apiResponse.js'
import { ApiError } from '../utils/ApiError.js'
import { signToken, authCookieOptions, TOKEN_COOKIE_NAME } from '../utils/jwt.js'

const safeUserSelect = { id: true, name: true, email: true, role: true, createdAt: true, updatedAt: true }

// Precomputed once at startup so login always pays the same bcrypt.compare
// cost whether or not the email exists — this keeps response timing from
// leaking which half of the credentials was wrong.
const DUMMY_HASH = await bcrypt.hash('fixit-timing-safety-placeholder', 10)

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) throw ApiError.conflict('An account with this email already exists.')

  // Role is always USER here — there is no public path to ADMIN.
  const passwordHash = await bcrypt.hash(password, 10)
  const user = await prisma.user.create({
    data: { name, email, passwordHash, role: 'USER' },
    select: safeUserSelect,
  })

  res.cookie(TOKEN_COOKIE_NAME, signToken(user.id), authCookieOptions())
  sendCreated(res, user)
})

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body

  const user = await prisma.user.findUnique({ where: { email } })
  const passwordMatches = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH)

  if (!user || !passwordMatches) {
    throw ApiError.unauthorized('Invalid email or password.')
  }

  res.cookie(TOKEN_COOKIE_NAME, signToken(user.id), authCookieOptions())

  const { passwordHash: _passwordHash, ...safeUser } = user
  sendSuccess(res, safeUser)
})

export const logout = asyncHandler(async (req, res) => {
  res.clearCookie(TOKEN_COOKIE_NAME, { ...authCookieOptions(), maxAge: undefined })
  sendSuccess(res, null, { message: 'Logged out.' })
})

export const getMe = asyncHandler(async (req, res) => {
  sendSuccess(res, req.user)
})
