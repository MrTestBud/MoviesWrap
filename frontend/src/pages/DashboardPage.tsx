import { useCallback, useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Bookmark, KeyRound, LogOut, MessageSquareText, Pencil, ShieldCheck, Star, ThumbsUp, Trash2 } from 'lucide-react'
import { getMoviesByIds } from '../api/movieApi'
import { deleteReview, getMyReviews } from '../api/reviewApi'
import { changePassword, getProfile } from '../api/userApi'
import ReviewCard from '../components/review/ReviewCard'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import EmptyState from '../components/ui/EmptyState'
import ErrorMessage from '../components/ui/ErrorMessage'
import PasswordInput from '../components/ui/PasswordInput'
import Spinner from '../components/ui/Spinner'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useWatchlist } from '../context/WatchlistContext'
import { usePageTitle } from '../hooks/usePageTitle'
import type { Movie, Review, UserProfile } from '../types/models'
import { getApiErrorMessage } from '../utils/errors'
import { formatDate, formatRating } from '../utils/format'
import { getInitials } from '../utils/poster'

function ChangePasswordForm() {
  const { notify } = useToast()
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (next.length < 6) return setError('Your new password must be at least 6 characters.')
    if (next !== confirm) return setError('The new passwords do not match.')
    setSaving(true)
    setError('')
    try {
      await changePassword(current, next)
      setCurrent('')
      setNext('')
      setConfirm('')
      notify('Password changed.', 'success')
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Could not change your password.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} className="card space-y-4 p-5">
      <h2 className="flex items-center gap-2 font-semibold text-fg">
        <KeyRound size={17} className="text-brand" /> Change password
      </h2>
      <div>
        <label className="label" htmlFor="current-password">Current password</label>
        <PasswordInput id="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} autoComplete="current-password" required />
      </div>
      <div>
        <label className="label" htmlFor="new-password">New password</label>
        <PasswordInput id="new-password" value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" minLength={6} required />
      </div>
      <div>
        <label className="label" htmlFor="confirm-password">Confirm new password</label>
        <PasswordInput id="confirm-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" required />
      </div>
      <ErrorMessage message={error} />
      <button type="submit" disabled={saving} className="btn btn-secondary w-full">
        {saving ? 'Saving…' : 'Update password'}
      </button>
    </form>
  )
}

export default function DashboardPage() {
  usePageTitle('Your profile')
  const { user, isAdmin, logout } = useAuth()
  const { ids } = useWatchlist()
  const { notify } = useToast()
  const navigate = useNavigate()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [movies, setMovies] = useState<Map<string, Movie>>(new Map())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [pendingDelete, setPendingDelete] = useState<Review | null>(null)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async () => {
    const [profileData, reviewData] = await Promise.all([getProfile(), getMyReviews()])
    const movieList = await getMoviesByIds(Array.from(new Set(reviewData.map((review) => review.movieId))))
    setProfile(profileData)
    setReviews(reviewData)
    setMovies(new Map(movieList.map((movie) => [movie.id, movie])))
  }, [])

  useEffect(() => {
    load()
      .catch((err: unknown) => setError(getApiErrorMessage(err, 'Unable to load your profile.')))
      .finally(() => setLoading(false))
  }, [load])

  const favoriteGenre = useMemo(() => {
    const counts = new Map<string, number>()
    reviews.forEach((review) => {
      const genre = movies.get(review.movieId)?.genre
      if (genre && review.rating >= 4) counts.set(genre, (counts.get(genre) ?? 0) + 1)
    })
    return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0]
  }, [reviews, movies])

  async function confirmDelete() {
    if (!pendingDelete) return
    setDeleting(true)
    try {
      await deleteReview(pendingDelete.id)
      setReviews((current) => current.filter((review) => review.id !== pendingDelete.id))
      setProfile((current) => (current ? { ...current, reviewCount: Math.max(0, current.reviewCount - 1) } : current))
      notify('Review deleted.', 'success')
      setPendingDelete(null)
    } catch (err: unknown) {
      notify(getApiErrorMessage(err, 'Could not delete this review.'), 'error')
    } finally {
      setDeleting(false)
    }
  }

  if (loading) return <Spinner label="Loading your profile…" />

  const stats = [
    { label: 'Reviews written', value: String(reviews.length), icon: MessageSquareText },
    { label: 'Average rating given', value: reviews.length ? formatRating(profile?.averageRatingGiven) : '–', icon: Star },
    { label: 'In watchlist', value: String(ids.length), icon: Bookmark },
    { label: 'Helpful votes received', value: String(profile?.helpfulVotesReceived ?? 0), icon: ThumbsUp },
  ]

  return (
    <div className="container-page py-10">
      <section className="card flex flex-col gap-6 p-6 sm:flex-row sm:items-center">
        <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-brand text-2xl font-extrabold text-black">
          {getInitials(user?.username ?? '')}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="truncate text-2xl font-extrabold text-fg">{user?.username}</h1>
            {isAdmin ? (
              <span className="badge bg-brand-soft text-brand">
                <ShieldCheck size={12} /> Admin
              </span>
            ) : null}
          </div>
          <p className="mt-1 text-sm text-muted">
            {profile?.memberSince ? `Member since ${formatDate(profile.memberSince)}` : 'MovieWrap member'}
            {favoriteGenre ? ` · Loves ${favoriteGenre}` : ''}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {isAdmin ? (
            <Link to="/admin" className="btn btn-secondary">
              <ShieldCheck size={16} /> Manage movies
            </Link>
          ) : null}
          <button
            type="button"
            onClick={() => {
              logout()
              navigate('/')
            }}
            className="btn btn-ghost"
          >
            <LogOut size={16} /> Log out
          </button>
        </div>
      </section>

      {error ? (
        <div className="mt-6">
          <ErrorMessage message={error} />
        </div>
      ) : null}

      <dl className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="card p-4">
            <dt className="flex items-center gap-2 text-xs text-subtle">
              <stat.icon size={14} /> {stat.label}
            </dt>
            <dd className="mt-1 text-2xl font-bold text-fg">{stat.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_340px]">
        <section>
          <h2 className="section-title mb-4">Your reviews</h2>
          {reviews.length === 0 ? (
            <EmptyState
              icon={MessageSquareText}
              title="You haven't reviewed anything yet"
              description="Rate a movie you've watched and it will show up here."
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
                  actions={
                    <>
                      <Link to={`/reviews/${review.id}/edit`} className="btn btn-ghost btn-icon btn-sm" aria-label="Edit review" title="Edit">
                        <Pencil size={15} />
                      </Link>
                      <button type="button" onClick={() => setPendingDelete(review)} className="btn btn-danger-ghost btn-icon btn-sm" aria-label="Delete review" title="Delete">
                        <Trash2 size={15} />
                      </button>
                    </>
                  }
                />
              ))}
            </div>
          )}
        </section>

        <aside>
          <h2 className="section-title mb-4">Account</h2>
          <ChangePasswordForm />
        </aside>
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete review?"
        message={`This permanently removes your review${pendingDelete && movies.get(pendingDelete.movieId) ? ` of “${movies.get(pendingDelete.movieId)?.title}”` : ''}.`}
        busy={deleting}
        onConfirm={() => void confirmDelete()}
        onClose={() => setPendingDelete(null)}
      />
    </div>
  )
}
