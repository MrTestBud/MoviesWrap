import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Clock, Flame, MessageSquareText, Sparkles, Star, Trophy } from 'lucide-react'
import { browseMovies, getGenres, getMoviesByIds, getStats } from '../api/movieApi'
import { getRecentReviews } from '../api/reviewApi'
import MoviePoster from '../components/movie/MoviePoster'
import MovieRail from '../components/movie/MovieRail'
import RatingStars from '../components/movie/RatingStars'
import TrailerButton from '../components/movie/TrailerButton'
import WatchlistButton from '../components/movie/WatchlistButton'
import ReviewCard from '../components/review/ReviewCard'
import ErrorMessage from '../components/ui/ErrorMessage'
import { useAuth } from '../context/AuthContext'
import { usePageTitle } from '../hooks/usePageTitle'
import type { Movie, Review, Stats } from '../types/models'
import { getApiErrorMessage } from '../utils/errors'
import { formatRating, formatRuntime, pluralize } from '../utils/format'

interface HomeData {
  topRated: Movie[]
  popular: Movie[]
  newest: Movie[]
  genres: string[]
  stats: Stats | null
  reviews: { review: Review; movie?: Movie }[]
}

const EMPTY: HomeData = { topRated: [], popular: [], newest: [], genres: [], stats: null, reviews: [] }

function valueOr<T, F>(result: PromiseSettledResult<T>, fallback: F): T | F {
  return result.status === 'fulfilled' ? result.value : fallback
}

function Hero({ movies, loading }: { movies: Movie[]; loading: boolean }) {
  const [index, setIndex] = useState(0)
  const featured = movies[index % Math.max(movies.length, 1)]

  useEffect(() => {
    if (movies.length < 2) return
    const timer = window.setInterval(() => setIndex((value) => (value + 1) % movies.length), 9000)
    return () => window.clearInterval(timer)
  }, [movies.length])

  if (loading) {
    return (
      <section className="border-b border-line">
        <div className="container-page grid items-center gap-10 py-16 md:grid-cols-[1fr_auto] md:py-24">
          <div className="space-y-4">
            <div className="skeleton h-4 w-40" />
            <div className="skeleton h-14 w-3/4" />
            <div className="skeleton h-4 w-1/2" />
            <div className="skeleton h-20 w-full max-w-xl" />
          </div>
          <div className="skeleton hidden aspect-[2/3] w-64 rounded-xl md:block" />
        </div>
      </section>
    )
  }

  if (!featured) {
    return (
      <section className="border-b border-line">
        <div className="container-page py-20 md:py-28">
          <p className="eyebrow">Welcome to MovieWrap</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-extrabold tracking-tight text-balance text-fg md:text-6xl">
            Movies worth talking about.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted">
            Discover films, read honest reviews and keep a watchlist of what to see next.
          </p>
          <Link to="/movies" className="btn btn-primary btn-lg mt-8">
            Explore movies <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    )
  }

  const runtime = formatRuntime(featured.runtimeMinutes)

  return (
    <section className="relative isolate overflow-hidden border-b border-line">
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        <MoviePoster key={featured.id} title={featured.title} posterUrl={featured.posterUrl} className="h-full w-full scale-110 opacity-35 blur-2xl" eager />
        <div className="absolute inset-0 bg-gradient-to-r from-bg via-bg/85 to-bg/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-transparent to-bg/40" />
      </div>

      <div className="container-page grid items-center gap-10 py-14 md:grid-cols-[1fr_auto] md:py-20">
        <div key={featured.id} className="animate-fade-in">
          <p className="eyebrow flex items-center gap-2">
            <Trophy size={14} /> {index === 0 ? 'Top rated on MovieWrap' : `Featured · #${index + 1} top rated`}
          </p>
          <h1 className="mt-4 max-w-3xl text-4xl font-extrabold tracking-tight text-balance text-fg md:text-6xl">
            {featured.title}
          </h1>
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted">
            {featured.releaseYear ? <span>{featured.releaseYear}</span> : null}
            {runtime ? (
              <span className="inline-flex items-center gap-1">
                <Clock size={14} /> {runtime}
              </span>
            ) : null}
            <Link to={`/movies?genre=${encodeURIComponent(featured.genre)}`} className="badge hover:text-fg">
              {featured.genre}
            </Link>
            {featured.director ? <span>Dir. {featured.director}</span> : null}
          </div>
          <div className="mt-4 flex items-center gap-3">
            <span className="text-3xl font-extrabold text-fg">{formatRating(featured.averageRating)}</span>
            <div>
              <RatingStars value={featured.averageRating} size={16} />
              <p className="text-xs text-subtle">{pluralize(featured.totalReviews || 0, 'review')}</p>
            </div>
          </div>
          <p className="mt-5 line-clamp-3 max-w-2xl text-base leading-relaxed text-white/75 md:text-lg">{featured.description}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to={`/movies/${featured.id}`} className="btn btn-primary btn-lg">
              View details <ArrowRight size={18} />
            </Link>
            <TrailerButton title={featured.title} year={featured.releaseYear} trailerUrl={featured.trailerUrl} className="btn btn-secondary btn-lg" />
            <WatchlistButton movieId={featured.id} title={featured.title} className="btn-lg" />
          </div>
          {movies.length > 1 ? (
            <div className="mt-8 flex gap-2" role="tablist" aria-label="Featured movies">
              {movies.map((movie, dot) => (
                <button
                  key={movie.id}
                  type="button"
                  role="tab"
                  aria-selected={dot === index}
                  aria-label={`Show ${movie.title}`}
                  onClick={() => setIndex(dot)}
                  className={`h-1.5 rounded-full transition-all ${dot === index ? 'w-8 bg-brand' : 'w-4 bg-white/25 hover:bg-white/40'}`}
                />
              ))}
            </div>
          ) : null}
        </div>

        <Link to={`/movies/${featured.id}`} className="hidden md:block" tabIndex={-1} aria-hidden="true">
          <MoviePoster
            key={featured.id}
            title={featured.title}
            posterUrl={featured.posterUrl}
            className="aspect-[2/3] w-60 animate-fade-in rounded-xl shadow-2xl shadow-black/70 ring-1 ring-white/10 lg:w-72"
            eager
          />
        </Link>
      </div>
    </section>
  )
}

export default function HomePage() {
  usePageTitle(null)
  const { isAuthenticated } = useAuth()
  const [data, setData] = useState<HomeData>(EMPTY)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    const [topRated, popular, newest, genres, stats, recent] = await Promise.allSettled([
      browseMovies({ sort: 'rating', size: 12 }),
      browseMovies({ sort: 'popular', size: 12 }),
      browseMovies({ sort: 'newest', size: 12 }),
      getGenres(),
      getStats(),
      getRecentReviews(6),
    ])

    if (topRated.status === 'rejected') {
      setError(getApiErrorMessage(topRated.reason, 'Unable to load the MovieWrap catalog.'))
    }

    const reviews = valueOr(recent, [] as Review[])
    let reviewMovies: Movie[] = []
    try {
      reviewMovies = await getMoviesByIds(Array.from(new Set(reviews.map((review) => review.movieId))))
    } catch {
      reviewMovies = []
    }
    const byId = new Map(reviewMovies.map((movie) => [movie.id, movie]))

    setData({
      topRated: valueOr(topRated, null)?.content ?? [],
      popular: (valueOr(popular, null)?.content ?? []).filter((movie) => movie.totalReviews > 0),
      newest: valueOr(newest, null)?.content ?? [],
      genres: valueOr(genres, [] as string[]),
      stats: valueOr(stats, null),
      reviews: reviews.map((review) => ({ review, movie: byId.get(review.movieId) })),
    })
    setLoading(false)
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const featured = data.topRated.slice(0, 5)

  return (
    <div>
      <Hero movies={featured} loading={loading} />

      <div className="container-page">
        {error ? (
          <div className="mt-8">
            <ErrorMessage message={error} onRetry={() => void load()} />
          </div>
        ) : null}

        {data.stats ? (
          <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: 'Movies', value: data.stats.movies },
              { label: 'Reviews', value: data.stats.reviews },
              { label: 'Members', value: data.stats.members },
              { label: 'Genres', value: data.stats.genres },
            ].map((stat) => (
              <div key={stat.label} className="card px-4 py-3">
                <dt className="text-xs text-subtle">{stat.label}</dt>
                <dd className="mt-0.5 text-2xl font-bold text-fg">{stat.value.toLocaleString()}</dd>
              </div>
            ))}
          </dl>
        ) : null}

        {data.genres.length ? (
          <section className="pt-8">
            <h2 className="sr-only">Browse by genre</h2>
            <div className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
              {data.genres.map((genre) => (
                <Link key={genre} to={`/movies?genre=${encodeURIComponent(genre)}`} className="chip">
                  {genre}
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        <MovieRail
          title="Top rated"
          subtitle="The community's highest-scoring films."
          icon={<Star size={20} className="text-brand" fill="currentColor" />}
          movies={data.topRated}
          loading={loading}
          seeAllTo="/movies?sort=rating"
        />
        <MovieRail
          title="Most reviewed"
          subtitle="What people are talking about right now."
          icon={<Flame size={20} className="text-brand" />}
          movies={data.popular}
          loading={loading}
          seeAllTo="/movies?sort=popular"
        />
        <MovieRail
          title="Newest releases"
          subtitle="The most recent films in the catalog."
          icon={<Sparkles size={20} className="text-brand" />}
          movies={data.newest}
          loading={loading}
          seeAllTo="/movies?sort=newest"
        />

        {data.reviews.length ? (
          <section className="py-6">
            <div className="mb-4 flex items-end justify-between gap-4">
              <div>
                <h2 className="section-title flex items-center gap-2">
                  <MessageSquareText size={20} className="text-brand" /> Latest reviews
                </h2>
                <p className="mt-1 text-sm text-muted">Fresh opinions from MovieWrap members.</p>
              </div>
              <Link to="/reviews" className="btn btn-ghost btn-sm text-brand">
                All reviews <ArrowRight size={14} />
              </Link>
            </div>
            <div className="grid gap-3 lg:grid-cols-2">
              {data.reviews.map(({ review, movie }) => (
                <ReviewCard key={review.id} review={review} movie={movie} />
              ))}
            </div>
          </section>
        ) : null}

        {!isAuthenticated ? (
          <section className="relative mt-10 overflow-hidden rounded-2xl border border-brand/25 bg-gradient-to-br from-brand/15 via-surface to-surface p-8 md:p-12">
            <h2 className="text-2xl font-extrabold tracking-tight text-fg md:text-3xl">Your taste, wrapped.</h2>
            <p className="mt-3 max-w-xl text-muted">
              Create a free account to rate movies, write reviews, vote on helpful reviews and keep a personal watchlist.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/register" className="btn btn-primary btn-lg">
                Create free account
              </Link>
              <Link to="/login" className="btn btn-secondary btn-lg">
                I already have one
              </Link>
            </div>
          </section>
        ) : null}
      </div>
    </div>
  )
}
