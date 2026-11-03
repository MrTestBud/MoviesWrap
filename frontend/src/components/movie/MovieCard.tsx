import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Star } from 'lucide-react'
import type { Movie } from '../../types/models'
import MoviePoster from './MoviePoster'

export default function MovieCard({ movie }: { movie: Movie }) {
  return (
    <motion.article whileHover={{ y: -7 }} transition={{ type: 'spring', stiffness: 280, damping: 22 }} className="group">
      <Link to={`/movies/${movie.id}`} className="block h-full">
        <div className="movie-card">
          <MoviePoster title={movie.title} genre={movie.genre} posterUrl={movie.posterUrl} className="aspect-[2/3] w-full" />
          <div className="p-3">
            <h3 className="line-clamp-1 text-[15px] font-bold text-white group-hover:text-violet-300">{movie.title}</h3>
            <div className="mt-2 flex items-center gap-2">
              <span className="imdb-rating"><Star size={13} fill="currentColor" /> {Number(movie.averageRating || 0).toFixed(1)}</span>
              <span className="text-xs text-white/40">{movie.totalReviews || 0}</span>
            </div>
            <p className="mt-2 line-clamp-1 text-xs font-medium uppercase tracking-wider text-white/40">
              {movie.releaseYear ? `${movie.releaseYear} • ` : ''}{movie.genre}
            </p>
          </div>
        </div>
      </Link>
    </motion.article>
  )
}
