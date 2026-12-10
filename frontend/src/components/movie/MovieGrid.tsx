import type { Movie } from '../../types/models'
import MovieCard from './MovieCard'
import SkeletonCard from './SkeletonCard'

const GRID = 'grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6'

export default function MovieGrid({
  movies,
  loading = false,
  skeletonCount = 12,
}: {
  movies: Movie[]
  loading?: boolean
  skeletonCount?: number
}) {
  if (loading) {
    return (
      <div className={GRID}>
        {Array.from({ length: skeletonCount }).map((_, index) => (
          <SkeletonCard key={index} />
        ))}
      </div>
    )
  }

  return (
    <div className={GRID}>
      {movies.map((movie) => (
        <MovieCard key={movie.id} movie={movie} />
      ))}
    </div>
  )
}
