import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/hooks/useToast'
import { Field, Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

export function Login() {
  const { login } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()

  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')

  function validate() {
    const next = {}
    if (!form.email.trim()) next.email = 'Email is required.'
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email address.'
    if (!form.password) next.password = 'Password is required.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setFormError('')
    if (!validate()) return

    setSubmitting(true)
    try {
      const user = await login(form)
      toast({ title: 'Welcome back', description: `Signed in as ${user.name}.`, variant: 'success' })
      const from = location.state?.from?.pathname
      navigate(from || (user.role === 'ADMIN' ? '/admin' : '/dashboard'), { replace: true })
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-16 sm:px-8">
      <div className="w-full max-w-sm">
        <h1 className="font-display text-5xl">Sign In</h1>
        <p className="mt-3 text-sm text-paper/50">Access your reports and their status.</p>

        <form onSubmit={handleSubmit} noValidate className="mt-10 flex flex-col gap-5">
          <Field label="Email" htmlFor="email" error={errors.email} required>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              error={errors.email}
              placeholder="you@organization.com"
            />
          </Field>

          <Field label="Password" htmlFor="password" error={errors.password} required>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              error={errors.password}
              placeholder="••••••••"
            />
          </Field>

          {formError && (
            <p role="alert" className="border border-status-open bg-status-open/10 px-4 py-3 text-sm text-status-open">
              {formError}
            </p>
          )}

          <Button type="submit" size="lg" disabled={submitting} className="mt-2 w-full">
            {submitting ? 'Signing In…' : 'Sign In'}
          </Button>
        </form>

        <p className="mt-8 text-center text-sm text-paper/50">
          Don’t have an account?{' '}
          <Link to="/register" className="text-paper underline underline-offset-4">
            Register
          </Link>
        </p>

        <div className="mt-10 border border-line bg-ink-2 p-4 text-xs text-paper/40">
          <p className="font-semibold uppercase tracking-widest text-paper/60">Demo accounts</p>
          <p className="mt-2">User &mdash; sarah.chen@fixit.io / password123</p>
          <p>Admin &mdash; admin@fixit.io / admin123</p>
        </div>
      </div>
    </div>
  )
}
