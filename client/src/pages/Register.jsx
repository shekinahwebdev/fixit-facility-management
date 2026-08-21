import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/hooks/useToast'
import { Field, Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

export function Register() {
  const { register } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()

  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  function validate() {
    const next = {}
    if (!form.name.trim()) next.name = 'Full name is required.'
    if (!form.email.trim()) next.email = 'Email is required.'
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email address.'
    if (!form.password) next.password = 'Password is required.'
    else if (form.password.length < 8) next.password = 'Password must be at least 8 characters.'
    if (form.confirmPassword !== form.password) next.confirmPassword = 'Passwords do not match.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setFormError('')
    if (!validate()) return

    setSubmitting(true)
    try {
      const user = await register(form)
      toast({ title: 'Account created', description: `Welcome to FixIt, ${user.name}.`, variant: 'success' })
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-16 sm:px-8">
      <div className="w-full max-w-sm">
        <h1 className="font-display text-5xl">Register</h1>
        <p className="mt-3 text-sm text-paper/50">Create an account to start reporting issues.</p>

        <form onSubmit={handleSubmit} noValidate className="mt-10 flex flex-col gap-5">
          <Field label="Full Name" htmlFor="name" error={errors.name} required>
            <Input
              id="name"
              autoComplete="name"
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
              error={errors.name}
              placeholder="Jordan Rivera"
            />
          </Field>

          <Field label="Email" htmlFor="email" error={errors.email} required>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(e) => update('email', e.target.value)}
              error={errors.email}
              placeholder="you@organization.com"
            />
          </Field>

          <Field label="Password" htmlFor="password" error={errors.password} hint="At least 8 characters." required>
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              value={form.password}
              onChange={(e) => update('password', e.target.value)}
              error={errors.password}
              placeholder="••••••••"
            />
          </Field>

          <Field label="Confirm Password" htmlFor="confirmPassword" error={errors.confirmPassword} required>
            <Input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              value={form.confirmPassword}
              onChange={(e) => update('confirmPassword', e.target.value)}
              error={errors.confirmPassword}
              placeholder="••••••••"
            />
          </Field>

          {formError && (
            <p role="alert" className="border border-status-open bg-status-open/10 px-4 py-3 text-sm text-status-open">
              {formError}
            </p>
          )}

          <Button type="submit" size="lg" disabled={submitting} className="mt-2 w-full">
            {submitting ? 'Creating Account…' : 'Register'}
          </Button>
        </form>

        <p className="mt-8 text-center text-sm text-paper/50">
          Already have an account?{' '}
          <Link to="/login" className="text-paper underline underline-offset-4">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  )
}
