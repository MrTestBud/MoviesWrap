import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, Search, Star, TrendingUp } from 'lucide-react'
import { getMoviesSortedByRating, getMoviesPopular, getAllMovies } from '../api/movieApi'
import MovieGrid from '../components/movie/MovieGrid'
import MoviePoster from '../components/movie/MoviePoster'
import { useAuth } from '../context/AuthContext'
import type { Movie } from '../types/models'
import { getApiErrorMessage } from '../utils/errors'
import ErrorMessage from '../components/ui/ErrorMessage'

function Rail({ title, subtitle, movies }: { title: string; subtitle: string; movies: Movie[] }) {
  return (
    <section className="imdb-section">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div className="border-l-4 border-yellow-400 pl-3">
          <h2 className="text-2xl font-black text-white md:text-3xl">{title}</h2>
          <p className="mt-1 text-sm text-white/45">{subtitle}</p>
        </div>
        <Link to="/movies" className="hidden items-center gap-1 text-sm font-bold text-yellow-400 hover:text-yellow-300 sm:flex">
          See all <ChevronRight size={16} />
        </Link>
      </div>
      <div className="imdb-rail">
        {movies.map((movie) => (
          <Link key={movie.id} to={`/movies/${movie.id}`} className="imdb-rail-card group">
            <div className="aspect-[2/3] overflow-hidden rounded-xl">
              <MoviePoster title={movie.title} genre={movie.genre} posterUrl={movie.posterUrl} className="h-full w-full" />
            </div>
            <h3 className="mt-3 line-clamp-1 text-sm font-bold text-white group-hover:text-yellow-400">{movie.title}</h3>
            <div className="mt-1 flex items-center gap-1 text-xs text-yellow-400"><Star size={12} fill="currentColor" /> {Number(movie.averageRating || 0).toFixed(1)}</div>
          </Link>
        ))}
      </div>
    </section>
  )
}

export default function HomePage() {
  const { isAuthenticated } = useAuth()
  const [rated, setRated] = useState<Movie[]>([])
  const [popular, setPopular] = useState<Movie[]>([])
  const [latest, setLatest] = useState<Movie[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    Promise.all([getMoviesSortedByRating(), getMoviesPopular(), getAllMovies()])
      .then(([topRated, mostReviewed, all]) => {
        if (!active) return
        setRated(topRated.slice(0, 10))
        setPopular(mostReviewed.slice(0, 10))
        setLatest([...all].sort((a, b) => (b.releaseYear || 0) - (a.releaseYear || 0)).slice(0, 10))
      })
      .catch((err: unknown) => active && setError(getApiErrorMessage(err, 'Unable to load the MovieWrap catalog.')))
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [isAuthenticated])

  const hero = useMemo(() => rated[0] || popular[0], [rated, popular])

  return (
    <div className="pb-16">
      <section className="imdb-hero">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(124,58,237,.42),transparent_35%),linear-gradient(90deg,#050507_0%,rgba(5,5,7,.82)_42%,rgba(5,5,7,.28)_100%)]" />
        {hero && <div className="absolute inset-y-0 right-0 hidden w-3/5 opacity-60 md:block"><MoviePoster title={hero.title} genre={hero.genre} posterUrl={hero.posterUrl} className="h-full w-full" /></div>}
        <div className="relative z-10 mx-auto flex min-h-[520px] max-w-7xl items-end px-5 pb-14 pt-28 md:min-h-[590px] md:items-center md:pb-10">
          <div className="max-w-2xl">
            <p className="mb-4 text-xs font-black uppercase tracking-[.3em] text-yellow-400">MovieWrap • The movie discovery experience</p>
            <h1 className="text-5xl font-black leading-[.95] tracking-tight text-white md:text-7xl">Movies worth talking about.</h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-white/65 md:text-lg">Discover popular films, compare community ratings, read honest reviews and build your own watchlist.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/movies" className="inline-flex items-center gap-2 rounded-lg bg-yellow-400 px-6 py-3 text-sm font-black text-black transition hover:bg-yellow-300"><Search size={17} /> Explore movies</Link>
              {hero && <Link to={`/movies/${hero.id}`} className="rounded-lg border border-white/15 bg-white/10 px-6 py-3 text-sm font-bold text-white backdrop-blur hover:bg-white/15">View featured movie</Link>}
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-5">
        {error && <div className="mt-8"><ErrorMessage message={error} /></div>}
        <div className="mt-10"><Rail title="Top Rated" subtitle="The highest-rated movies in the MovieWrap community." movies={rated} /></div>
        <Rail title="Most Reviewed" subtitle="Movies getting the most attention from our reviewers." movies={popular} />
        <Rail title="Recently Released" subtitle="Browse the newest titles in your collection." movies={latest} />

        <section className="mt-14 rounded-2xl border border-white/10 bg-white/[.025] p-5 md:p-8">
          <div className="mb-6 flex items-center gap-3"><TrendingUp className="text-yellow-400" /><div><h2 className="text-2xl font-black text-white">Explore the collection</h2><p className="text-sm text-white/45">Everything in one IMDb-inspired catalog.</p></div></div>
          <MovieGrid movies={rated.slice(0, 5)} loading={loading} />
        </section>
      </main>
    </div>
  )
}
