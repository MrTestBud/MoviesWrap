import { useRef } from 'react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { Movie } from '../../types/models'
import MovieCard from './MovieCard'
import SkeletonCard from './SkeletonCard'

export default function MovieRail({
  title,
  subtitle,
  movies,
  loading = false,
  seeAllTo,
  icon,
}: {
  title: string
  subtitle?: string
  movies: Movie[]
  loading?: boolean
  seeAllTo?: string
  icon?: ReactNode
}) {
  const railRef = useRef<HTMLDivElement | null>(null)

  if (!loading && movies.length === 0) {
    return null
  }

  function scroll(direction: 1 | -1) {
    const rail = railRef.current
    if (rail) rail.scrollBy({ left: direction * rail.clientWidth * 0.85, behavior: 'smooth' })
  }

  return (
    <section className="py-6">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <h2 className="section-title flex items-center gap-2">
            {icon}
            {title}
          </h2>
          {subtitle ? <p className="mt-1 text-sm text-muted">{subtitle}</p> : null}
        </div>
        <div className="flex items-center gap-1">
          {seeAllTo ? (
            <Link to={seeAllTo} className="btn btn-ghost btn-sm text-brand hover:text-brand-strong">
              See all <ChevronRight size={14} />
            </Link>
          ) : null}
          <button type="button" onClick={() => scroll(-1)} className="btn btn-ghost btn-icon btn-sm hidden md:inline-flex" aria-label={`Scroll ${title} left`}>
            <ChevronLeft size={18} />
          </button>
          <button type="button" onClick={() => scroll(1)} className="btn btn-ghost btn-icon btn-sm hidden md:inline-flex" aria-label={`Scroll ${title} right`}>
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
      <div ref={railRef} className="scroll-rail">
        {(loading ? Array.from({ length: 8 }) : movies).map((movie, index) => (
          <div key={loading ? index : (movie as Movie).id} className="w-[42%] shrink-0 snap-start sm:w-[30%] md:w-[22%] lg:w-[17%] xl:w-[14.5%]">
            {loading ? <SkeletonCard /> : <MovieCard movie={movie as Movie} />}
          </div>
        ))}
      </div>
    </section>
  )
}
