import { useId, useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { AlertCircle, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { ApiError } from '@/services/api'
import { Button } from '@/components/ui/Button'
import { Logo } from '@/components/brand/Logo'
import { Backdrop } from '@/components/brand/Backdrop'
import { cn } from '@/lib/cn'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

interface FieldErrors {
  email?: string
  password?: string
}

function validate(email: string, password: string): FieldErrors {
  const errors: FieldErrors = {}
  if (!email.trim()) errors.email = 'Email is required'
  else if (!EMAIL_RE.test(email.trim())) errors.email = 'Enter a valid email address'
  if (!password) errors.password = 'Password is required'
  return errors
}

export default function Login() {
  const { isAuthenticated, login, signOutReason } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/overview'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [touched, setTouched] = useState({ email: false, password: false })
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const ids = { email: useId(), password: useId(), error: useId() }

  if (isAuthenticated) return <Navigate to={from} replace />

  const errors = validate(email, password)
  const show = (f: keyof FieldErrors) => (touched[f] || submitted) && errors[f]

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    setFormError(null)
    if (Object.keys(errors).length > 0) return
    setSubmitting(true)
    try {
      await login(email.trim(), password)
      navigate(from, { replace: true })
    } catch (err) {
      const message =
        err instanceof ApiError && err.status === 401
          ? 'Incorrect email or password. Please try again.'
          : err instanceof Error
            ? err.message
            : 'Sign in failed. Please try again.'
      setFormError(message)
      setSubmitting(false)
    }
  }

  const inputCls = (invalid: boolean) =>
    cn(
      'h-11 w-full rounded-md border bg-white px-3 text-[15px] text-ink-900 placeholder:text-ink-400 transition-shadow',
      'focus:outline-none focus:ring-2 focus:ring-offset-0',
      invalid ? 'border-danger-500 focus:ring-danger-200' : 'border-line focus:border-brand-500 focus:ring-brand-100',
    )

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      <Backdrop />
      <div className="relative grid w-full max-w-5xl items-center gap-10 lg:grid-cols-[1fr_420px]">
        <div className="hidden text-white lg:block">
          <h1 className="text-4xl font-semibold leading-tight tracking-tight">
            Welcome to the
            <br />
            Crowd Management System
          </h1>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/70">
            Live occupancy, footfall, dwell time and visitor demographics for every site — in one place.
          </p>
        </div>

        <div className="mx-auto w-full max-w-[420px] overflow-hidden rounded-xl bg-white shadow-pop">
          <div className="relative flex h-24 items-center justify-center overflow-hidden">
            <Backdrop />
            <Logo className="relative" />
          </div>
          <form onSubmit={onSubmit} noValidate className="space-y-5 p-7" aria-describedby={formError ? ids.error : undefined}>
            <div className="lg:hidden">
              <h1 className="text-lg font-semibold text-ink-900">Welcome to the Crowd Management System</h1>
            </div>
            <div>
              <h2 className="text-base font-semibold text-ink-900">Sign in</h2>
              <p className="mt-0.5 text-sm text-ink-500">Use your organisation account to continue.</p>
            </div>

            {(formError || signOutReason) && (
              <div
                id={ids.error}
                role="alert"
                className={cn(
                  'flex items-start gap-2 rounded-md border px-3 py-2.5 text-sm',
                  formError ? 'border-danger-200 bg-danger-50 text-danger-700' : 'border-warning-200 bg-warning-50 text-warning-700',
                )}
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                <span>{formError ?? signOutReason}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor={ids.email} className="block text-sm font-medium text-ink-700">
                Email <span className="text-danger-600" aria-hidden>*</span>
              </label>
              <input
                id={ids.email}
                type="email"
                inputMode="email"
                autoComplete="username"
                autoFocus
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                aria-invalid={Boolean(show('email'))}
                aria-describedby={show('email') ? `${ids.email}-err` : undefined}
                aria-required
                placeholder="name@company.com"
                className={inputCls(Boolean(show('email')))}
              />
              {show('email') && (
                <p id={`${ids.email}-err`} className="text-xs text-danger-600">
                  {errors.email}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor={ids.password} className="block text-sm font-medium text-ink-700">
                Password <span className="text-danger-600" aria-hidden>*</span>
              </label>
              <div className="relative">
                <input
                  id={ids.password}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, password: true }))}
                  aria-invalid={Boolean(show('password'))}
                  aria-describedby={show('password') ? `${ids.password}-err` : undefined}
                  aria-required
                  placeholder="Enter your password"
                  className={cn(inputCls(Boolean(show('password'))), 'pr-11')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-md text-ink-500 hover:text-ink-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  aria-controls={ids.password}
                >
                  {showPassword ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
                </button>
              </div>
              {show('password') && (
                <p id={`${ids.password}-err`} className="text-xs text-danger-600">
                  {errors.password}
                </p>
              )}
            </div>

            <Button type="submit" size="lg" className="w-full" loading={submitting}>
              {submitting ? 'Signing in…' : 'Login'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
