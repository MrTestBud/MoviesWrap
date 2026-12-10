import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { getMovieById } from '../api/movieApi'
import { getMyReviews, updateReview } from '../api/reviewApi'
import MoviePoster from '../components/movie/MoviePoster'
import ReviewForm from '../components/review/ReviewForm'
import EmptyState from '../components/ui/EmptyState'
import Spinner from '../components/ui/Spinner'
import { useToast } from '../context/ToastContext'
import { usePageTitle } from '../hooks/usePageTitle'
import type { Movie, Review } from '../types/models'
import { getApiErrorMessage } from '../utils/errors'

export default function EditReviewPage() {
  usePageTitle('Edit review')
  const { id } = useParams()
  const navigate = useNavigate()
  const { notify } = useToast()
  const [review, setReview] = useState<Review | null>(null)
  const [movie, setMovie] = useState<Movie | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')

  useEffect(() => {
    let active = true
    // Only the author can edit, so the review must be among the user's own reviews.
    getMyReviews()
      .then(async (reviews) => {
        const match = reviews.find((item) => item.id === id)
        if (!match) {
          if (active) setError('This review does not exist or is not yours to edit.')
          return
        }
        if (active) setReview(match)
        const movieData = await getMovieById(match.movieId).catch(() => null)
        if (active) setMovie(movieData)
      })
      .catch((err: unknown) => active && setError(getApiErrorMessage(err, 'Unable to load this review.')))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [id])

  async function handleSubmit(payload: { rating: number; comment: string }) {
    if (!review) return
    setSaving(true)
    setFormError('')
    try {
      await updateReview(review.id, payload)
      notify('Review updated.', 'success')
      navigate(movie ? `/movies/${movie.id}#reviews` : '/dashboard')
    } catch (err: unknown) {
      setFormError(getApiErrorMessage(err, 'Could not update this review.'))
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Spinner label="Loading review…" />

  if (error || !review) {
    return (
      <div className="container-page max-w-xl py-16">
        <EmptyState title="Review unavailable" description={error} action={<Link to="/dashboard" className="btn btn-primary">Back to profile</Link>} />
      </div>
    )
  }

  return (
    <div className="container-page max-w-2xl py-10">
      <Link to="/dashboard" className="btn btn-ghost btn-sm -ml-3">
        <ArrowLeft size={15} /> Back to profile
      </Link>
      <div className="mt-4 mb-6 flex items-center gap-4">
        {movie ? <MoviePoster title={movie.title} posterUrl={movie.posterUrl} className="aspect-[2/3] w-16 rounded-md" /> : null}
        <div>
          <p className="eyebrow">Edit review</p>
          <h1 className="mt-1 text-2xl font-extrabold text-fg">{movie?.title ?? 'Your review'}</h1>
        </div>
      </div>
      <ReviewForm
        title="Your review"
        submitLabel="Save changes"
        initialRating={review.rating}
        initialComment={review.comment}
        loading={saving}
        error={formError}
        onSubmit={handleSubmit}
        onCancel={() => navigate(-1)}
      />
    </div>
  )
}
