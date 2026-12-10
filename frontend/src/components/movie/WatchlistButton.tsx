import type { MouseEvent } from 'react'
import { Bookmark, BookmarkCheck } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useWatchlist } from '../../context/WatchlistContext'

export default function WatchlistButton({
  movieId,
  title,
  variant = 'full',
  className = '',
}: {
  movieId: string
  title?: string
  variant?: 'full' | 'icon'
  className?: string
}) {
  const { isAuthenticated } = useAuth()
  const { has, toggle, isPending } = useWatchlist()
  const navigate = useNavigate()
  const location = useLocation()
  const saved = has(movieId)
  const busy = isPending(movieId)
  const label = saved ? 'In watchlist' : 'Add to watchlist'

  function handleClick(event: MouseEvent) {
    event.preventDefault()
    event.stopPropagation()
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location.pathname + location.search } })
      return
    }
    void toggle(movieId, title)
  }

  if (variant === 'icon') {
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={busy}
        aria-pressed={saved}
        aria-label={saved ? `Remove ${title ?? 'movie'} from watchlist` : `Add ${title ?? 'movie'} to watchlist`}
        title={label}
        className={`grid h-9 w-9 place-items-center rounded-full backdrop-blur-md transition ${
          saved ? 'bg-brand text-black' : 'bg-black/60 text-white hover:bg-black/80'
        } ${className}`}
      >
        {saved ? <BookmarkCheck size={17} /> : <Bookmark size={17} />}
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={busy}
      aria-pressed={saved}
      className={`btn ${saved ? 'btn-secondary text-brand' : 'btn-secondary'} ${className}`}
    >
      {saved ? <BookmarkCheck size={17} /> : <Bookmark size={17} />}
      {label}
    </button>
  )
}
