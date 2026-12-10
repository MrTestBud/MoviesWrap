import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Bookmark, Shuffle } from 'lucide-react'
import { getMoviesByIds } from '../api/movieApi'
import MovieGrid from '../components/movie/MovieGrid'
import EmptyState from '../components/ui/EmptyState'
import ErrorMessage from '../components/ui/ErrorMessage'
import { useWatchlist } from '../context/WatchlistContext'
import { usePageTitle } from '../hooks/usePageTitle'
import type { Movie } from '../types/models'
import { getApiErrorMessage } from '../utils/errors'
import { formatRuntime, pluralize } from '../utils/format'

type SortKey = 'added' | 'title' | 'rating' | 'year'

export default function WatchlistPage() {
  usePageTitle('Watchlist')
  const navigate = useNavigate()
  const { ids, loaded } = useWatchlist()
  const [movies, setMovies] = useState<Map<string, Movie>>(new Map())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [sort, setSort] = useState<SortKey>('added')

  // Fetch details only for ids we have never requested (removals need no request,
  // and ids of deleted movies are not requested again).
  const requested = useRef(new Set<string>())

  useEffect(() => {
    if (!loaded) return
    const toFetch = ids.filter((id) => !requested.current.has(id))
    if (toFetch.length === 0) {
      setLoading(false)
      return
    }
    toFetch.forEach((id) => requested.current.add(id))
    setLoading(true)
    getMoviesByIds(toFetch)
      .then((list) => {
        setMovies((current) => {
          const next = new Map(current)
          list.forEach((movie) => next.set(movie.id, movie))
          return next
        })
      })
      .catch((err: unknown) => {
        toFetch.forEach((id) => requested.current.delete(id))
        setError(getApiErrorMessage(err, 'Unable to load your watchlist.'))
      })
      .finally(() => setLoading(false))
  }, [loaded, ids])

  const list = useMemo(() => {
    const items = ids.map((id) => movies.get(id)).filter((movie): movie is Movie => Boolean(movie))
    switch (sort) {
      case 'title':
        return [...items].sort((a, b) => a.title.localeCompare(b.title))
      case 'rating':
        return [...items].sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0))
      case 'year':
        return [...items].sort((a, b) => (b.releaseYear || 0) - (a.releaseYear || 0))
      default:
        return [...items].reverse()
    }
  }, [ids, movies, sort])

  const totalMinutes = list.reduce((sum, movie) => sum + (movie.runtimeMinutes || 0), 0)

  function surpriseMe() {
    if (!list.length) return
    const pick = list[Math.floor(Math.random() * list.length)]
    navigate(`/movies/${pick.id}`)
  }

  const showSpinner = !loaded || (loading && list.length === 0 && ids.length > 0)

  return (
    <div className="container-page py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Your collection</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-fg md:text-4xl">Watchlist</h1>
          <p className="mt-2 text-sm text-muted">
            {ids.length
              ? `${pluralize(ids.length, 'movie')}${totalMinutes ? ` · about ${formatRuntime(totalMinutes)} of watching` : ''}`
              : 'Movies you want to watch later, all in one place.'}
          </p>
        </div>
        {ids.length ? (
          <div className="flex flex-wrap gap-2">
            <select value={sort} onChange={(event) => setSort(event.target.value as SortKey)} className="input h-10 w-auto" aria-label="Sort watchlist">
              <option value="added">Recently added</option>
              <option value="title">Title A–Z</option>
              <option value="rating">Highest rated</option>
              <option value="year">Newest releases</option>
            </select>
            <button type="button" onClick={surpriseMe} className="btn btn-primary" disabled={!list.length}>
              <Shuffle size={16} /> Pick for me
            </button>
          </div>
        ) : null}
      </div>

      <div className="mt-8">
        {error ? <ErrorMessage message={error} /> : null}
        {showSpinner ? (
          <MovieGrid movies={[]} loading skeletonCount={Math.min(Math.max(ids.length, 6), 12)} />
        ) : ids.length === 0 ? (
          <EmptyState
            icon={Bookmark}
            title="Your watchlist is empty"
            description="Tap the bookmark on any movie to save it here for later."
            action={<Link to="/movies" className="btn btn-primary">Discover movies</Link>}
          />
        ) : (
          <MovieGrid movies={list} />
        )}
      </div>
    </div>
  )
}
