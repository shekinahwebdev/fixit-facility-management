import { api } from './api'

export async function register({ name, email, password }) {
  const res = await api.post('/auth/register', { name, email, password })
  return res.data.data
}

export async function login({ email, password }) {
  const res = await api.post('/auth/login', { email, password })
  return res.data.data
}

export async function logout() {
  await api.post('/auth/logout')
}

export async function getCurrentUser() {
  try {
    const res = await api.get('/auth/me')
    return res.data.data
  } catch (err) {
    // No session yet (first load, logged out, or expired) — not an error
    // the rest of the app needs to see.
    if (err.status === 401) return null
    throw err
  }
}
