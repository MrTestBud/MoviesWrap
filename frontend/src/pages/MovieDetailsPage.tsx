import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { CalendarDays, Clapperboard, Clock, MessageSquareText, Pencil, Share2, ShieldCheck, Trash2, UsersRound } from 'lucide-react'
import { getMovieById, getSimilarMovies } from '../api/movieApi'
import { createReview, deleteReview, getRatingDistribution, getReviewsByMovieId, toggleReviewLike, updateReview } from '../api/reviewApi'
import MoviePoster from '../components/movie/MoviePoster'
import MovieRail from '../components/movie/MovieRail'
import RatingStars from '../components/movie/RatingStars'
import TrailerButton from '../components/movie/TrailerButton'
import WatchlistButton from '../components/movie/WatchlistButton'
import ReviewCard from '../components/review/ReviewCard'
import ReviewForm from '../components/review/ReviewForm'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import EmptyState from '../components/ui/EmptyState'
import ErrorMessage from '../components/ui/ErrorMessage'
import Spinner from '../components/ui/Spinner'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { usePageTitle } from '../hooks/usePageTitle'
import type { Movie, Review, ReviewSort } from '../types/models'
import { getApiErrorMessage, getApiStatus } from '../utils/errors'
import { formatRating, formatRuntime, pluralize } from '../utils/format'

const REVIEW_SORTS: { value: ReviewSort; label: string }[] = [
  { value: 'newest', label: 'Newest' },
  { value: 'helpful', label: 'Most helpful' },
  { value: 'highest', label: 'Highest rating' },
  { value: 'lowest', label: 'Lowest rating' },
  { value: 'oldest', label: 'Oldest' },
]

export default function MovieDetailsPage() {
  const { id = '' } = useParams()
  const location = useLocation()
  const { user, isAuthenticated, isAdmin } = useAuth()
  const { notify } = useToast()

  const [movie, setMovie] = useState<Movie | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [distribution, setDistribution] = useState<Record<number, number>>({})
  const [similar, setSimilar] = useState<Movie[]>([])
  const [sort, setSort] = useState<ReviewSort>('newest')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notFound, setNotFound] = useState(false)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [editing, setEditing] = useState(false)
  const [pendingDelete, setPendingDelete] = useState<Review | null>(null)
  const [deleting, setDeleting] = useState(false)

  usePageTitle(movie?.title)

  const refreshReviews = useCallback(
    async (movieId: string, reviewSort: ReviewSort) => {
      const [movieData, reviewData, distributionData] = await Promise.all([
        getMovieById(movieId),
        getReviewsByMovieId(movieId, reviewSort),
        getRatingDistribution(movieId),
      ])
      setMovie(movieData)
      setReviews(reviewData)
      setDistribution(distributionData)
    },
    [],
  )

  // Load the movie (and reset per-movie state) whenever the id changes.
  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    setNotFound(false)
    setEditing(false)
    setFormError('')
    setSort('newest')
    setSimilar([])
    refreshReviews(id, 'newest')
      .catch((err: unknown) => {
        if (!active) return
        if (getApiStatus(err) === 404) setNotFound(true)
        else setError(getApiErrorMessage(err, 'Unable to load this movie.'))
      })
      .finally(() => active && setLoading(false))
    getSimilarMovies(id, 12)
      .then((data) => active && setSimilar(data))
      .catch(() => undefined)
    return () => {
      active = false
    }
  }, [id, refreshReviews])

  async function changeSort(next: ReviewSort) {
    setSort(next)
    try {
      setReviews(await getReviewsByMovieId(id, next))
    } catch (err: unknown) {
      notify(getApiErrorMessage(err, 'Could not sort reviews.'), 'error')
    }
  }

  const myReview = useMemo(
    () => (user ? reviews.find((review) => review.reviewerName.toLowerCase() === user.username.toLowerCase()) : undefined),
    [reviews, user],
  )
  const otherReviews = useMemo(() => reviews.filter((review) => review !== myReview), [reviews, myReview])

  async function handleCreate(payload: { rating: number; comment: string }) {
    setSaving(true)
    setFormError('')
    try {
      await createReview({ movieId: id, ...payload })
      await refreshReviews(id, sort)
      notify('Your review is live. Thanks for sharing!', 'success')
    } catch (err: unknown) {
      setFormError(getApiErrorMessage(err, 'Could not save your review.'))
    } finally {
      setSaving(false)
    }
  }

  async function handleUpdate(payload: { rating: number; comment: string }) {
    if (!myReview) return
    setSaving(true)
    setFormError('')
    try {
      await updateReview(myReview.id, payload)
      await refreshReviews(id, sort)
      setEditing(false)
      notify('Review updated.', 'success')
    } catch (err: unknown) {
      setFormError(getApiErrorMessage(err, 'Could not update your review.'))
    } finally {
      setSaving(false)
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return
    setDeleting(true)
    try {
      await deleteReview(pendingDelete.id)
      await refreshReviews(id, sort)
      notify('Review deleted.', 'success')
      setPendingDelete(null)
      setEditing(false)
    } catch (err: unknown) {
      notify(getApiErrorMessage(err, 'Could not delete this review.'), 'error')
    } finally {
      setDeleting(false)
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

  async function share() {
    const url = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({ title: movie?.title, url })
      } else {
        await navigator.clipboard.writeText(url)
        notify('Link copied to clipboard.', 'success')
      }
    } catch {
      // User closed the share sheet; nothing to do.
    }
  }

  if (loading) {
    return <Spinner label="Loading movie…" />
  }

  if (notFound || (!movie && !error)) {
    return (
      <div className="container-page py-16">
        <EmptyState
          title="Movie not found"
          description="It may have been removed from the catalog, or the link is wrong."
          action={<Link to="/movies" className="btn btn-primary">Browse movies</Link>}
        />
      </div>
    )
  }

  if (!movie) {
    return (
      <div className="container-page py-16">
        <ErrorMessage message={error} onRetry={() => window.location.reload()} />
      </div>
    )
  }

  const runtime = formatRuntime(movie.runtimeMinutes)
  const total = movie.totalReviews || 0

  return (
    <div>
      <section className="relative isolate overflow-hidden border-b border-line">
        <div className="absolute inset-0 -z-10" aria-hidden="true">
          <MoviePoster title={movie.title} posterUrl={movie.posterUrl} className="h-full w-full scale-110 opacity-30 blur-3xl" eager />
          <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/80 to-bg/50" />
        </div>
        <div className="container-page grid gap-8 py-10 md:grid-cols-[260px_1fr] md:py-14 lg:grid-cols-[300px_1fr]">
          <MoviePoster
            title={movie.title}
            posterUrl={movie.posterUrl}
            className="mx-auto aspect-[2/3] w-48 rounded-xl shadow-2xl shadow-black/70 ring-1 ring-white/10 md:w-full"
            eager
          />
          <div className="flex flex-col justify-center">
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
              <Link to={`/movies?genre=${encodeURIComponent(movie.genre)}`} className="badge hover:text-fg">
                {movie.genre}
              </Link>
              {movie.releaseYear ? <span>{movie.releaseYear}</span> : null}
              {runtime ? <span>· {runtime}</span> : null}
            </div>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-balance text-fg sm:text-4xl md:text-5xl">{movie.title}</h1>
            {movie.director ? (
              <p className="mt-2 text-muted">
                Directed by{' '}
                <Link to={`/movies?q=${encodeURIComponent(movie.director)}`} className="font-medium text-fg hover:text-brand">
                  {movie.director}
                </Link>
              </p>
            ) : null}

            <div className="mt-5 flex items-center gap-4">
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-extrabold text-fg">{formatRating(movie.averageRating)}</span>
                <span className="text-sm text-subtle">/ 5</span>
              </div>
              <div>
                <RatingStars value={movie.averageRating} size={18} />
                <p className="mt-0.5 text-xs text-subtle">{total ? pluralize(total, 'rating') : 'Not rated yet'}</p>
              </div>
            </div>

            <p className="mt-5 max-w-3xl text-base leading-relaxed text-white/80">{movie.description}</p>

            {movie.cast?.length ? (
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold tracking-wider text-subtle uppercase">Starring</span>
                {movie.cast.map((name) => (
                  <Link key={name} to={`/movies?q=${encodeURIComponent(name)}`} className="chip">
                    {name}
                  </Link>
                ))}
              </div>
            ) : null}

            <div className="mt-7 flex flex-wrap gap-3">
              <WatchlistButton movieId={movie.id} title={movie.title} />
              <TrailerButton title={movie.title} year={movie.releaseYear} trailerUrl={movie.trailerUrl} />
              <a href="#reviews" className="btn btn-secondary">
                <MessageSquareText size={16} /> {myReview ? 'Your review' : 'Rate it'}
              </a>
              <button type="button" onClick={() => void share()} className="btn btn-ghost btn-icon" aria-label="Share this movie" title="Share">
                <Share2 size={17} />
              </button>
              {isAdmin ? (
                <Link to={`/admin?edit=${movie.id}`} className="btn btn-ghost" title="Edit movie">
                  <ShieldCheck size={16} /> Edit
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <div className="container-page grid gap-10 py-10 lg:grid-cols-[1fr_320px]">
        <section id="reviews" className="scroll-mt-24">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="section-title">User reviews</h2>
              <p className="mt-1 text-sm text-muted">{total ? pluralize(total, 'review') : 'Be the first to review this movie.'}</p>
            </div>
            {reviews.length > 1 ? (
              <select value={sort} onChange={(event) => void changeSort(event.target.value as ReviewSort)} className="input h-9 w-auto text-xs" aria-label="Sort reviews">
                {REVIEW_SORTS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            ) : null}
          </div>

          <div className="space-y-3">
            {!isAuthenticated ? (
              <div className="card flex flex-col items-start gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-muted">Seen it? Log in to rate it and share what you thought.</p>
                <Link to="/login" state={{ from: location.pathname }} className="btn btn-primary btn-sm">
                  Log in to review
                </Link>
              </div>
            ) : myReview && !editing ? (
              <ReviewCard
                review={myReview}
                currentUser={user?.username}
                highlight
                actions={
                  <>
                    <button type="button" onClick={() => { setFormError(''); setEditing(true) }} className="btn btn-ghost btn-icon btn-sm" aria-label="Edit your review" title="Edit">
                      <Pencil size={15} />
                    </button>
                    <button type="button" onClick={() => setPendingDelete(myReview)} className="btn btn-danger-ghost btn-icon btn-sm" aria-label="Delete your review" title="Delete">
                      <Trash2 size={15} />
                    </button>
                  </>
                }
              />
            ) : myReview && editing ? (
              <ReviewForm
                title="Edit your review"
                submitLabel="Save changes"
                initialRating={myReview.rating}
                initialComment={myReview.comment}
                loading={saving}
                error={formError}
                onSubmit={handleUpdate}
                onCancel={() => setEditing(false)}
              />
            ) : (
              <ReviewForm loading={saving} error={formError} onSubmit={handleCreate} />
            )}

            {otherReviews.length === 0 && !myReview ? (
              <EmptyState compact icon={MessageSquareText} title="No reviews yet" description="Your review could be the first one people read." />
            ) : (
              otherReviews.map((review) => (
                <ReviewCard
                  key={review.id}
                  review={review}
                  currentUser={user?.username}
                  onToggleLike={handleLike}
                  actions={
                    isAdmin ? (
                      <button type="button" onClick={() => setPendingDelete(review)} className="btn btn-danger-ghost btn-icon btn-sm" aria-label={`Remove review by ${review.reviewerName}`} title="Remove (admin)">
                        <Trash2 size={15} />
                      </button>
                    ) : undefined
                  }
                />
              ))
            )}
          </div>
        </section>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-fg">Rating breakdown</h3>
            <div className="mt-4 space-y-2">
              {[5, 4, 3, 2, 1].map((rating) => {
                const count = distribution[rating] || 0
                const width = total ? Math.round((count / total) * 100) : 0
                return (
                  <div key={rating} className="grid grid-cols-[2rem_1fr_2rem] items-center gap-3 text-xs text-muted">
                    <span>{rating}★</span>
                    <div className="h-2 overflow-hidden rounded-full bg-white/[0.08]">
                      <div className="h-full rounded-full bg-brand transition-all duration-500" style={{ width: `${width}%` }} />
                    </div>
                    <span className="text-right tabular-nums">{count}</span>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="card p-5">
            <h3 className="text-sm font-semibold text-fg">Details</h3>
            <dl className="mt-4 space-y-3 text-sm">
              {movie.releaseYear ? (
                <div className="flex items-center gap-3">
                  <CalendarDays size={16} className="text-subtle" />
                  <dt className="text-muted">Released</dt>
                  <dd className="ml-auto text-fg">{movie.releaseYear}</dd>
                </div>
              ) : null}
              {runtime ? (
                <div className="flex items-center gap-3">
                  <Clock size={16} className="text-subtle" />
                  <dt className="text-muted">Runtime</dt>
                  <dd className="ml-auto text-fg">{runtime}</dd>
                </div>
              ) : null}
              {movie.director ? (
                <div className="flex items-center gap-3">
                  <Clapperboard size={16} className="text-subtle" />
                  <dt className="text-muted">Director</dt>
                  <dd className="ml-auto text-right text-fg">{movie.director}</dd>
                </div>
              ) : null}
              <div className="flex items-center gap-3">
                <UsersRound size={16} className="text-subtle" />
                <dt className="text-muted">Reviews</dt>
                <dd className="ml-auto text-fg">{total}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>

      <div className="container-page">
        <MovieRail title={`More ${movie.genre} movies`} subtitle="Highly rated picks from the same genre." movies={similar} seeAllTo={`/movies?genre=${encodeURIComponent(movie.genre)}`} />
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title={pendingDelete && pendingDelete === myReview ? 'Delete your review?' : 'Remove this review?'}
        message={
          pendingDelete && pendingDelete !== myReview
            ? `This permanently removes ${pendingDelete.reviewerName}'s review and updates the movie's rating.`
            : 'This permanently removes your review and rating for this movie.'
        }
        busy={deleting}
        onConfirm={() => void confirmDelete()}
        onClose={() => setPendingDelete(null)}
      />
    </div>
  )
}
