import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Bookmark, BookmarkCheck, Play, Clock, UserRound } from 'lucide-react'
import axios from 'axios'
import { getMovieById } from '../api/movieApi'
import { createReview, getRatingDistribution, getReviewsByMovieId } from '../api/reviewApi'
import { addToWatchlist, getWatchlist, removeFromWatchlist } from '../api/userApi'
import MoviePoster from '../components/movie/MoviePoster'
import RatingBadge from '../components/movie/RatingBadge'
import ReviewCard from '../components/review/ReviewCard'
import ReviewForm from '../components/review/ReviewForm'
import EmptyState from '../components/ui/EmptyState'
import ErrorMessage from '../components/ui/ErrorMessage'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import type { Movie, Review } from '../types/models'
import { getApiErrorMessage } from '../utils/errors'

export default function MovieDetailsPage() {
  const { id } = useParams()
  const { isAuthenticated } = useAuth()
  const { notify } = useToast()
  const [movie, setMovie] = useState<Movie | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [distribution, setDistribution] = useState<Record<number, number>>({})
  const [watchlisted, setWatchlisted] = useState(false)
  const [watchlistBusy, setWatchlistBusy] = useState(false)

  async function loadMovie(movieId: string) {
    const [movieData, reviewData, distributionData] = await Promise.all([
      getMovieById(movieId),
      getReviewsByMovieId(movieId),
      getRatingDistribution(movieId),
    ])
    setMovie(movieData)
    setReviews(reviewData)
    setDistribution(distributionData)
  }

  useEffect(() => {
    if (!id) {
      return
    }
    let active = true
    setLoading(true)
    loadMovie(id)
      .then(async () => {
        if (isAuthenticated) {
          try { setWatchlisted((await getWatchlist()).includes(id)) } catch { setWatchlisted(false) }
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(getApiErrorMessage(err, 'Movie not found.'))
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false)
        }
      })
    return () => {
      active = false
    }
  }, [id, isAuthenticated])


  async function toggleWatchlist() {
    if (!id) return
    setWatchlistBusy(true)
    try {
      const ids = watchlisted ? await removeFromWatchlist(id) : await addToWatchlist(id)
      setWatchlisted(ids.includes(id))
      notify(watchlisted ? 'Removed from watchlist.' : 'Added to watchlist.', 'success')
    } catch (err: unknown) {
      notify(getApiErrorMessage(err, 'Could not update your watchlist.'), 'error')
    } finally { setWatchlistBusy(false) }
  }

  async function handleCreate(payload: { rating: number; comment: string }) {
    if (!id) {
      return
    }
    setSaving(true)
    setFormError('')
    try {
      await createReview({ movieId: id, rating: payload.rating, comment: payload.comment })
      await loadMovie(id)
      notify('Review published.', 'success')
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.status === 400) {
        setFormError('You have already reviewed this movie.')
      } else {
        setFormError(getApiErrorMessage(err, 'Could not save your review.'))
      }
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <LoadingSpinner label="Loading movie..." />
  }

  if (error || !movie) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <ErrorMessage message={error || 'Movie not found.'} />
        <Link to="/movies" className="mt-6 inline-block text-sm text-violet-300">
          Back to Movies
        </Link>
      </div>
    )
  }

  return (
    <div>
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-12 md:grid-cols-[280px_1fr] md:py-16">
          <MoviePoster title={movie.title} genre={movie.genre} posterUrl={movie.posterUrl} className="h-[420px] w-full rounded-3xl shadow-2xl" />
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.2em] text-violet-300"><span>{movie.genre}</span>{movie.releaseYear ? <><span className="text-white/20">•</span><span className="text-white/45">{movie.releaseYear}</span></> : null}</div>
            <h1 className="mt-3 text-4xl font-semibold text-white md:text-5xl">{movie.title}</h1>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <RatingBadge rating={movie.averageRating} reviews={movie.totalReviews} />
              {isAuthenticated ? <button type="button" disabled={watchlistBusy} onClick={() => void toggleWatchlist()} className="inline-flex items-center gap-2 rounded-full border border-violet-300/30 px-4 py-2 text-sm text-violet-100 hover:bg-white/5">{watchlisted ? <BookmarkCheck size={16}/> : <Bookmark size={16}/>} {watchlisted ? 'In Watchlist' : 'Add to Watchlist'}</button> : null}
              <a href={movie.trailerUrl || `https://www.youtube.com/results?search_query=${encodeURIComponent(movie.title + ' official trailer')}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-black hover:bg-violet-100"><Play size={15} fill="currentColor"/> Watch Trailer</a>
            </div>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-violet-100/80">{movie.description}</p>
            <div className="mt-6 flex flex-wrap gap-4 text-sm text-white/55">
              {movie.runtimeMinutes ? <span className="inline-flex items-center gap-1.5"><Clock size={15}/> {movie.runtimeMinutes} min</span> : null}
              {movie.director ? <span className="inline-flex items-center gap-1.5"><UserRound size={15}/> Directed by {movie.director}</span> : null}
            </div>
            {movie.cast?.length ? <p className="mt-3 text-sm text-white/50">Cast: <span className="text-white/75">{movie.cast.join(' • ')}</span></p> : null}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-10">
        <div className="glass-panel rounded-3xl p-6 md:p-7">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div><h2 className="text-xl font-semibold text-white">Audience rating</h2><p className="mt-1 text-sm text-white/45">How MovieWrap reviewers scored this movie.</p></div>
            <div className="text-right"><span className="text-4xl font-bold text-white">{Number(movie.averageRating || 0).toFixed(1)}</span><span className="ml-1 text-white/40">/ 5</span></div>
          </div>
          <div className="mt-6 space-y-2">
            {[5,4,3,2,1].map((rating) => { const count = distribution[rating] || 0; const total = Math.max(movie.totalReviews || 0, 1); const width = Math.round((count / total) * 100); return <div key={rating} className="grid grid-cols-[28px_1fr_42px] items-center gap-3 text-xs text-white/60"><span>{rating}★</span><div className="h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-yellow-400" style={{width: `${width}%`}} /></div><span className="text-right">{count}</span></div> })}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16">
        <h2 className="mb-6 text-2xl font-semibold text-white">Reviews</h2>
        {reviews.length === 0 ? (
          <EmptyState title="No reviews yet" description="Be the first to wrap this title." />
        ) : (
          <div className="grid gap-4">
            {reviews.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
          </div>
        )}

        <div className="mt-10">
          {isAuthenticated ? (
            <ReviewForm loading={saving} error={formError} onSubmit={handleCreate} />
          ) : (
            <div className="glass-panel rounded-3xl p-6 text-sm text-violet-100/80">
              <Link to="/login" className="text-violet-300 underline">
                Log in
              </Link>{' '}
              to write a review. Your username is taken from the JWT, not from the form.
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
