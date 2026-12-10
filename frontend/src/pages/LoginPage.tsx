import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/auth/AuthLayout'
import ErrorMessage from '../components/ui/ErrorMessage'
import PasswordInput from '../components/ui/PasswordInput'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { usePageTitle } from '../hooks/usePageTitle'
import { getApiErrorMessage } from '../utils/errors'

export default function LoginPage() {
  usePageTitle('Log in')
  const { login, isAuthenticated } = useAuth()
  const { notify } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/'
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (isAuthenticated && !loading) {
    return <Navigate to={from} replace />
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setLoading(true)
    setError('')
    try {
      const session = await login(username.trim(), password)
      notify(`Welcome back, ${session.username}!`, 'success')
      navigate(from, { replace: true })
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Invalid username or password'))
      setLoading(false)
    }
  }

  return (
    <AuthLayout title="Log in" subtitle="Welcome back. Pick up where you left off.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label" htmlFor="login-username">Username</label>
          <input
            id="login-username"
            required
            autoFocus
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            autoComplete="username"
            className="input"
          />
        </div>
        <div>
          <label className="label" htmlFor="login-password">Password</label>
          <PasswordInput id="login-password" required value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" />
        </div>
        <ErrorMessage message={error} />
        <button type="submit" disabled={loading} className="btn btn-primary btn-lg w-full">
          {loading ? 'Signing in…' : 'Log in'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        New to MovieWrap?{' '}
        <Link to="/register" state={{ from }} className="link">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  )
}
