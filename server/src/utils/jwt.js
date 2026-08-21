import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'

const EXPIRES_IN = '7d'

export const TOKEN_COOKIE_NAME = 'fixit_token'
export const TOKEN_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000

export function signToken(userId) {
  return jwt.sign({ sub: userId }, env.jwtSecret, { expiresIn: EXPIRES_IN })
}

export function verifyToken(token) {
  return jwt.verify(token, env.jwtSecret)
}

// Cross-port localhost (client on 5173, API on 5050/5000) is same-site, so
// sameSite: 'lax' delivers the cookie on normal fetch/XHR in development.
// A real production deployment putting the API on a different domain than
// the client needs sameSite: 'none' + secure: true instead.

export function authCookieOptions() {
  const useSecureCookies = process.env.COOKIE_SECURE === 'true'

  return {
    httpOnly: true,
    secure: useSecureCookies,
    sameSite: useSecureCookies ? 'none' : 'lax',
    maxAge: TOKEN_MAX_AGE_MS,
    path: '/',
  }
}

