import { useState } from 'react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ThumbsUp } from 'lucide-react'
import type { Movie, Review } from '../../types/models'
import { reviewDate, timeAgo } from '../../utils/format'
import { getInitials } from '../../utils/poster'
import RatingStars from '../movie/RatingStars'
import MoviePoster from '../movie/MoviePoster'

const CLAMP_AT = 320

export default function ReviewCard({
  review,
  movie,
  actions,
  currentUser,
  onToggleLike,
  highlight = false,
}: {
  review: Review
  /** When given, shows which movie the review belongs to. */
  movie?: Movie
  actions?: ReactNode
  currentUser?: string | null
  onToggleLike?: (review: Review) => void
  highlight?: boolean
}) {
  const [expanded, setExpanded] = useState(false)
  const likes = review.likedBy?.length ?? 0
  const liked = Boolean(currentUser && review.likedBy?.includes(currentUser))
  const isOwn = Boolean(currentUser && review.reviewerName.toLowerCase() === currentUser.toLowerCase())
  const long = review.comment.length > CLAMP_AT
  const date = reviewDate(review)

  return (
    <article className={`card flex gap-4 p-4 sm:p-5 ${highlight ? 'border-brand/40 bg-brand-soft/40' : ''}`}>
      {movie ? (
        <Link to={`/movies/${movie.id}`} className="shrink-0">
          <MoviePoster title={movie.title} posterUrl={movie.posterUrl} className="aspect-[2/3] w-14 rounded-md sm:w-16" />
        </Link>
      ) : (
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-surface-3 text-sm font-bold text-fg" aria-hidden="true">
          {getInitials(review.reviewerName)}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {movie ? (
              <Link to={`/movies/${movie.id}`} className="line-clamp-1 font-semibold text-fg hover:text-brand">
                {movie.title}
              </Link>
            ) : null}
            <p className={`text-sm ${movie ? 'text-muted' : 'font-semibold text-fg'}`}>
              {movie ? 'by ' : ''}
              {review.reviewerName}
              {isOwn ? <span className="badge ml-2 align-middle">You</span> : null}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-subtle">
              <RatingStars value={review.rating} size={13} />
              {date ? <span title={date.toLocaleString()}>{timeAgo(date)}</span> : null}
              {review.updatedAt ? <span>· edited</span> : null}
            </div>
          </div>
          {actions ? <div className="flex shrink-0 gap-1">{actions}</div> : null}
        </div>

        <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-white/80">
          {long && !expanded ? `${review.comment.slice(0, CLAMP_AT).trimEnd()}…` : review.comment}
        </p>
        {long ? (
          <button type="button" className="mt-1 text-xs font-semibold text-brand hover:underline" onClick={() => setExpanded((v) => !v)}>
            {expanded ? 'Show less' : 'Read more'}
          </button>
        ) : null}

        {onToggleLike || likes > 0 ? (
          <div className="mt-3 flex items-center gap-2">
            {onToggleLike && !isOwn ? (
              <button
                type="button"
                onClick={() => onToggleLike(review)}
                aria-pressed={liked}
                className={`btn btn-sm ${liked ? 'bg-brand-soft text-brand' : 'btn-ghost'}`}
              >
                <ThumbsUp size={14} fill={liked ? 'currentColor' : 'none'} />
                Helpful{likes ? ` · ${likes}` : ''}
              </button>
            ) : likes > 0 ? (
              <span className="inline-flex items-center gap-1.5 text-xs text-subtle">
                <ThumbsUp size={13} /> {likes} found this helpful
              </span>
            ) : null}
          </div>
        ) : null}
      </div>
    </article>
  )
}
