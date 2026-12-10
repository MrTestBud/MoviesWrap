import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { addToWatchlist, getWatchlist, removeFromWatchlist } from '../api/userApi'
import { getApiErrorMessage } from '../utils/errors'
import { useAuth } from './AuthContext'
import { useToast } from './ToastContext'

interface WatchlistContextValue {
  /** Movie ids in the order they were added. */
  ids: string[]
  loaded: boolean
  has: (movieId: string) => boolean
  isPending: (movieId: string) => boolean
  /** Adds or removes the movie. Returns the new state, or null when it failed. */
  toggle: (movieId: string, title?: string) => Promise<boolean | null>
}

const WatchlistContext = createContext<WatchlistContextValue | null>(null)

export function WatchlistProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, user } = useAuth()
  const { notify } = useToast()
  const [ids, setIds] = useState<string[]>([])
  const [loaded, setLoaded] = useState(false)
  const [pending, setPending] = useState<Set<string>>(() => new Set())

  useEffect(() => {
    if (!isAuthenticated) {
      setIds([])
      setLoaded(false)
      return
    }
    let active = true
    getWatchlist()
      .then((data) => active && setIds(data))
      .catch(() => active && setIds([]))
      .finally(() => active && setLoaded(true))
    return () => {
      active = false
    }
  }, [isAuthenticated, user?.username])

  const idSet = useMemo(() => new Set(ids), [ids])

  const toggle = useCallback(
    async (movieId: string, title?: string) => {
      const adding = !idSet.has(movieId)
      setPending((current) => new Set(current).add(movieId))
      // Optimistic update so the UI responds instantly.
      setIds((current) => (adding ? [...current, movieId] : current.filter((id) => id !== movieId)))
      try {
        const next = adding ? await addToWatchlist(movieId) : await removeFromWatchlist(movieId)
        setIds(next)
        const name = title ? `“${title}”` : 'Movie'
        notify(adding ? `${name} added to your watchlist` : `${name} removed from your watchlist`, 'success')
        return adding
      } catch (error: unknown) {
        setIds((current) => (adding ? current.filter((id) => id !== movieId) : [...current, movieId]))
        notify(getApiErrorMessage(error, 'Could not update your watchlist.'), 'error')
        return null
      } finally {
        setPending((current) => {
          const next = new Set(current)
          next.delete(movieId)
          return next
        })
      }
    },
    [idSet, notify],
  )

  const value = useMemo<WatchlistContextValue>(
    () => ({
      ids,
      loaded,
      has: (movieId: string) => idSet.has(movieId),
      isPending: (movieId: string) => pending.has(movieId),
      toggle,
    }),
    [ids, loaded, idSet, pending, toggle],
  )

  return <WatchlistContext.Provider value={value}>{children}</WatchlistContext.Provider>
}

export function useWatchlist(): WatchlistContextValue {
  const context = useContext(WatchlistContext)
  if (!context) {
    throw new Error('useWatchlist must be used inside WatchlistProvider')
  }
  return context
}
