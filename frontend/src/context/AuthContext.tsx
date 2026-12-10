import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { loginUser, registerUser } from '../api/authApi'
import { clearToken, getStoredToken, storeToken } from '../api/apiClient'
import type { AuthResponse, UserSession } from '../types/models'
import { getJwtExpiry, getRoleFromToken, getUsernameFromToken, isJwtExpired } from '../utils/jwt'
import { useToast } from './ToastContext'

interface AuthContextValue {
  user: UserSession | null
  isAuthenticated: boolean
  isAdmin: boolean
  login: (username: string, password: string) => Promise<UserSession>
  register: (username: string, password: string) => Promise<UserSession>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

function sessionFromToken(token: string | null): UserSession | null {
  if (!token || isJwtExpired(token)) {
    return null
  }
  const username = getUsernameFromToken(token)
  return username ? { username, role: getRoleFromToken(token) } : null
}

function initialSession(): { token: string | null; user: UserSession | null } {
  const token = getStoredToken()
  const user = sessionFromToken(token)
  if (token && !user) {
    clearToken()
    return { token: null, user: null }
  }
  return { token, user }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const { notify } = useToast()
  const [{ token, user }, setSession] = useState(initialSession)
  const userRef = useRef(user)

  useEffect(() => {
    userRef.current = user
  }, [user])

  const logout = useCallback(() => {
    clearToken()
    setSession({ token: null, user: null })
  }, [])

  const acceptAuth = useCallback((auth: AuthResponse): UserSession => {
    storeToken(auth.token)
    const session = sessionFromToken(auth.token) ?? { username: auth.username, role: auth.role }
    setSession({ token: auth.token, user: session })
    return session
  }, [])

  // The API rejected our token: sign out and explain why.
  useEffect(() => {
    function onUnauthorized() {
      if (userRef.current) {
        notify('Your session has expired. Please log in again.', 'info')
      }
      setSession({ token: null, user: null })
    }
    window.addEventListener('moviewrap:unauthorized', onUnauthorized)
    return () => window.removeEventListener('moviewrap:unauthorized', onUnauthorized)
  }, [notify])

  // Sign out automatically when the token expires while the tab is open.
  useEffect(() => {
    if (!token) return
    const expiry = getJwtExpiry(token)
    if (!expiry) return
    const delay = Math.min(expiry - Date.now(), 2_147_000_000)
    const timer = window.setTimeout(() => {
      logout()
      notify('Your session has expired. Please log in again.', 'info')
    }, Math.max(0, delay))
    return () => window.clearTimeout(timer)
  }, [token, logout, notify])

  // Keep several open tabs in sync.
  useEffect(() => {
    function onStorage(event: StorageEvent) {
      if (event.key === 'moviewrap_token') {
        setSession(initialSession())
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const login = useCallback(
    async (username: string, password: string) => acceptAuth(await loginUser(username, password)),
    [acceptAuth],
  )

  const register = useCallback(
    async (username: string, password: string) => acceptAuth(await registerUser(username, password)),
    [acceptAuth],
  )

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === 'ADMIN',
      login,
      register,
      logout,
    }),
    [user, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return context
}
