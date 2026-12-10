import { Link } from 'react-router-dom'
import { Star } from 'lucide-react'
import type { Movie } from '../../types/models'
import { formatRating } from '../../utils/format'
import MoviePoster from './MoviePoster'
import WatchlistButton from './WatchlistButton'

export default function MovieCard({ movie, showWatchlist = true }: { movie: Movie; showWatchlist?: boolean }) {
  return (
    <article className="group relative animate-fade-in">
      <Link to={`/movies/${movie.id}`} className="block rounded-xl focus-visible:outline-offset-4">
        <div className="relative overflow-hidden rounded-xl border border-line bg-surface shadow-lg shadow-black/30 transition duration-300 group-hover:-translate-y-1 group-hover:border-white/20 group-hover:shadow-black/60">
          <MoviePoster title={movie.title} posterUrl={movie.posterUrl} className="aspect-[2/3] w-full" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/85 to-transparent" />
          {movie.totalReviews ? (
            <div className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-md bg-black/70 px-1.5 py-0.5 text-xs font-bold text-white backdrop-blur">
              <Star size={12} className="text-brand" fill="currentColor" strokeWidth={0} />
              {formatRating(movie.averageRating)}
              <span className="font-medium text-white/55">({movie.totalReviews})</span>
            </div>
          ) : (
            <div className="absolute bottom-2.5 left-2.5 rounded-md bg-black/70 px-1.5 py-0.5 text-[11px] font-semibold text-white/70 backdrop-blur">
              Not rated yet
            </div>
          )}
        </div>
        <h3 className="mt-3 line-clamp-1 text-sm font-semibold text-fg transition-colors group-hover:text-brand">{movie.title}</h3>
        <p className="mt-0.5 line-clamp-1 text-xs text-subtle">
          {[movie.releaseYear, movie.genre].filter(Boolean).join(' · ')}
        </p>
      </Link>
      {showWatchlist ? (
        <WatchlistButton
          movieId={movie.id}
          title={movie.title}
          variant="icon"
          className="absolute top-2 right-2 opacity-100 sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100 sm:aria-pressed:opacity-100"
        />
      ) : null}
    </article>
  )
}
