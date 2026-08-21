import axios from 'axios'

// httpOnly cookie auth: the browser attaches the session cookie automatically
// on every request to the API's origin as long as withCredentials is set —
// there is no token for this code to see or store.
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
})

export const AUTH_EXPIRED_EVENT = 'fixit:auth-expired'

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      const connectionError = new Error("We couldn't connect to FixIt right now. Please try again.")
      connectionError.status = 0
      return Promise.reject(connectionError)
    }

    const { status, data, config } = error.response
    const isAuthEndpoint = config?.url?.startsWith('/auth/')

    // A 401 on any request other than the auth endpoints themselves means a
    // previously-valid session has expired or was revoked — tell the rest of
    // the app so it can clear stale user state and fall back to the login
    // screen. /auth/* routes report their own 401s locally (e.g. "invalid
    // credentials" on login, or "no session" on the initial /auth/me check).
    if (status === 401 && !isAuthEndpoint) {
      window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT))
    }

    const message = data?.message || 'Something went wrong.'
    const apiError = new Error(message)
    apiError.status = status
    apiError.details = data?.details
    return Promise.reject(apiError)
  }
)
