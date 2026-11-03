import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getWatchlist, removeFromWatchlist } from '../api/userApi'
import { getMovieById } from '../api/movieApi'
import MovieGrid from '../components/movie/MovieGrid'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import ErrorMessage from '../components/ui/ErrorMessage'
import EmptyState from '../components/ui/EmptyState'
import type { Movie } from '../types/models'
import { getApiErrorMessage } from '../utils/errors'

export default function WatchlistPage() {
  const [movies, setMovies] = useState<Movie[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    Promise.resolve().then(async () => {
      const ids = await getWatchlist()
      const result = await Promise.all(ids.map((id) => getMovieById(id).catch(() => null)))
      if (active) setMovies(result.filter((movie): movie is Movie => Boolean(movie)))
    }).catch((err: unknown) => active && setError(getApiErrorMessage(err, 'Unable to load your watchlist.')))
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [])

  async function remove(movieId: string) {
    await removeFromWatchlist(movieId)
    setMovies((current) => current.filter((movie) => movie.id !== movieId))
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div><p className="text-xs uppercase tracking-[0.22em] text-violet-300">Your collection</p><h1 className="mt-2 text-4xl font-semibold text-white">Watchlist</h1><p className="mt-2 text-sm text-violet-200/70">Movies you want to watch later, all in one place.</p></div>
        <Link to="/movies" className="rounded-full bg-violet-600 px-5 py-2.5 text-sm text-white hover:bg-violet-500">Add movies</Link>
      </div>
      {error ? <ErrorMessage message={error} /> : null}
      {loading ? <LoadingSpinner label="Loading your watchlist..." /> : movies.length === 0 ? <EmptyState title="Your watchlist is empty" description="Save movies from their details page and they will appear here." action={<Link to="/movies" className="rounded-full bg-violet-600 px-5 py-2.5 text-sm text-white">Explore movies</Link>} /> : <div><MovieGrid movies={movies} /><div className="mt-6 flex flex-wrap gap-2">{movies.map((movie) => <button key={movie.id} onClick={() => void remove(movie.id)} className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-white/60 hover:border-red-400/40 hover:text-red-200">Remove {movie.title}</button>)}</div></div>}
    </div>
  )
}
