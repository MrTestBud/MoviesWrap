import axios from 'axios'
import type { InternalAxiosRequestConfig } from 'axios'

const TOKEN_KEY = 'moviewrap_token'

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function storeToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY)
}

const envBase = import.meta.env.VITE_API_BASE_URL?.trim()

/** '/api' locally (Vite proxy), or the absolute backend URL in production. */
export const API_BASE_URL = envBase ? envBase.replace(/\/+$/, '') : '/api'

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  // Free hosting tiers can take ~30-60s to wake up, so be patient before giving up.
  timeout: 90_000,
  headers: { Accept: 'application/json' },
})

// ---------------------------------------------------------------------------
// Slow-request tracking: lets the UI explain cold starts instead of looking broken.
// ---------------------------------------------------------------------------
const SLOW_AFTER_MS = 4_000
let slowCount = 0
const slowListeners = new Set<() => void>()
const slowTimers = new WeakMap<object, { timer: number; fired: boolean }>()

function emitSlow() {
  slowListeners.forEach((listener) => listener())
}

export function subscribeSlowRequests(listener: () => void): () => void {
  slowListeners.add(listener)
  return () => slowListeners.delete(listener)
}

export function hasSlowRequests(): boolean {
  return slowCount > 0
}

function trackStart(config: InternalAxiosRequestConfig) {
  const entry = { timer: 0, fired: false }
  entry.timer = window.setTimeout(() => {
    entry.fired = true
    slowCount += 1
    emitSlow()
  }, SLOW_AFTER_MS)
  slowTimers.set(config, entry)
}

function trackEnd(config: InternalAxiosRequestConfig | undefined) {
  if (!config) return
  const entry = slowTimers.get(config)
  if (!entry) return
  window.clearTimeout(entry.timer)
  slowTimers.delete(config)
  if (entry.fired) {
    slowCount = Math.max(0, slowCount - 1)
    emitSlow()
  }
}

apiClient.interceptors.request.use((config) => {
  const token = getStoredToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  trackStart(config)
  return config
})

apiClient.interceptors.response.use(
  (response) => {
    trackEnd(response.config)
    return response
  },
  (error: unknown) => {
    if (axios.isAxiosError(error)) {
      trackEnd(error.config)
      const sentToken = Boolean(error.config?.headers?.Authorization)
      if (error.response?.status === 401 && sentToken) {
        // The token was rejected (expired, or the account no longer exists).
        clearToken()
        window.dispatchEvent(new CustomEvent('moviewrap:unauthorized'))
      }
    }
    return Promise.reject(error)
  },
)

export default apiClient
