import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { MessageSquareText } from 'lucide-react'
import { getMoviesByIds } from '../api/movieApi'
import { getRecentReviews, toggleReviewLike } from '../api/reviewApi'
import ReviewCard from '../components/review/ReviewCard'
import EmptyState from '../components/ui/EmptyState'
import ErrorMessage from '../components/ui/ErrorMessage'
import Spinner from '../components/ui/Spinner'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { usePageTitle } from '../hooks/usePageTitle'
import type { Movie, Review } from '../types/models'
import { getApiErrorMessage } from '../utils/errors'

const STEP = 15
const MAX = 50

export default function ReviewsPage() {
  usePageTitle('Latest reviews')
  const { user, isAuthenticated } = useAuth()
  const { notify } = useToast()
  const [limit, setLimit] = useState(STEP)
  const [reviews, setReviews] = useState<Review[]>([])
  const [movies, setMovies] = useState<Map<string, Movie>>(new Map())
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(async (count: number) => {
    const data = await getRecentReviews(count)
    const movieList = await getMoviesByIds(Array.from(new Set(data.map((review) => review.movieId))))
    setReviews(data)
    setMovies(new Map(movieList.map((movie) => [movie.id, movie])))
  }, [])

  useEffect(() => {
    load(STEP)
      .catch((err: unknown) => setError(getApiErrorMessage(err, 'Unable to load reviews.')))
      .finally(() => setLoading(false))
  }, [load])

  async function loadMore() {
    const next = Math.min(limit + STEP, MAX)
    setLoadingMore(true)
    try {
      await load(next)
      setLimit(next)
    } catch (err: unknown) {
      notify(getApiErrorMessage(err, 'Could not load more reviews.'), 'error')
    } finally {
      setLoadingMore(false)
    }
  }

  async function handleLike(review: Review) {
    if (!isAuthenticated) {
      notify('Log in to vote on reviews.', 'info')
      return
    }
    try {
      const updated = await toggleReviewLike(review.id)
      setReviews((current) => current.map((item) => (item.id === updated.id ? updated : item)))
    } catch (err: unknown) {
      notify(getApiErrorMessage(err, 'Could not register your vote.'), 'error')
    }
  }

  const canLoadMore = reviews.length >= limit && limit < MAX

  return (
    <div className="container-page max-w-4xl py-10">
      <p className="eyebrow">Community</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-fg md:text-4xl">Latest reviews</h1>
      <p className="mt-2 text-sm text-muted">What MovieWrap members have been watching and saying, newest first.</p>

      <div className="mt-8">
        {loading ? (
          <Spinner label="Loading reviews…" />
        ) : error ? (
          <ErrorMessage message={error} onRetry={() => window.location.reload()} />
        ) : reviews.length === 0 ? (
          <EmptyState
            icon={MessageSquareText}
            title="No reviews yet"
            description="Pick a movie you've seen and be the first to share your take."
            action={<Link to="/movies" className="btn btn-primary">Find a movie</Link>}
          />
        ) : (
          <div className="space-y-3">
            {reviews.map((review) => (
              <ReviewCard
                key={review.id}
                review={review}
                movie={movies.get(review.movieId)}
                currentUser={user?.username}
                onToggleLike={handleLike}
              />
            ))}
            {canLoadMore ? (
              <div className="pt-4 text-center">
                <button type="button" onClick={() => void loadMore()} disabled={loadingMore} className="btn btn-secondary">
                  {loadingMore ? 'Loading…' : 'Load more reviews'}
                </button>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  )
}
