import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Check } from 'lucide-react'
import AuthLayout from '../components/auth/AuthLayout'
import ErrorMessage from '../components/ui/ErrorMessage'
import PasswordInput from '../components/ui/PasswordInput'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { usePageTitle } from '../hooks/usePageTitle'
import { getApiErrorMessage } from '../utils/errors'

const USERNAME_PATTERN = /^[A-Za-z0-9_.-]{3,20}$/

function Rule({ ok, children }: { ok: boolean; children: string }) {
  return (
    <li className={`flex items-center gap-1.5 text-xs ${ok ? 'text-emerald-400' : 'text-subtle'}`}>
      <Check size={13} className={ok ? 'opacity-100' : 'opacity-30'} /> {children}
    </li>
  )
}

export default function RegisterPage() {
  usePageTitle('Create account')
  const { register, isAuthenticated } = useAuth()
  const { notify } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/'
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (isAuthenticated && !loading) {
    return <Navigate to={from} replace />
  }

  const usernameOk = USERNAME_PATTERN.test(username.trim())
  const passwordOk = password.length >= 6
  const matchOk = password.length > 0 && password === confirm

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!usernameOk) return setError('Usernames are 3–20 characters: letters, numbers, dots, dashes or underscores.')
    if (!passwordOk) return setError('Your password must be at least 6 characters.')
    if (!matchOk) return setError('The passwords do not match.')
    setLoading(true)
    setError('')
    try {
      const session = await register(username.trim(), password)
      notify(`Welcome to MovieWrap, ${session.username}!`, 'success')
      navigate(from, { replace: true })
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Could not create your account.'))
      setLoading(false)
    }
  }

  return (
    <AuthLayout title="Create your account" subtitle="Free forever. Takes ten seconds.">
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label className="label" htmlFor="register-username">Username</label>
          <input
            id="register-username"
            required
            autoFocus
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            autoComplete="username"
            maxLength={20}
            className="input"
          />
        </div>
        <div>
          <label className="label" htmlFor="register-password">Password</label>
          <PasswordInput id="register-password" required value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" />
        </div>
        <div>
          <label className="label" htmlFor="register-confirm">Confirm password</label>
          <PasswordInput id="register-confirm" required value={confirm} onChange={(event) => setConfirm(event.target.value)} autoComplete="new-password" />
        </div>
        <ul className="space-y-1">
          <Rule ok={usernameOk}>3–20 characters: letters, numbers, . _ -</Rule>
          <Rule ok={passwordOk}>Password has at least 6 characters</Rule>
          <Rule ok={matchOk}>Passwords match</Rule>
        </ul>
        <ErrorMessage message={error} />
        <button type="submit" disabled={loading} className="btn btn-primary btn-lg w-full">
          {loading ? 'Creating account…' : 'Create account'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        Already have an account?{' '}
        <Link to="/login" state={{ from }} className="link">
          Log in
        </Link>
      </p>
    </AuthLayout>
  )
}
