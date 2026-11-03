import { useEffect, useState } from 'react'
import { Film } from 'lucide-react'
import { getPosterCandidates, getPosterInitials, getPosterPalette } from '../../utils/poster'

export default function MoviePoster({
  title,
  genre,
  posterUrl,
  className = '',
}: {
  title: string
  genre: string
  posterUrl?: string
  className?: string
}) {
  const [from, mid, to] = getPosterPalette(title)
  const candidates = getPosterCandidates(title, posterUrl)
  const [sourceIndex, setSourceIndex] = useState(0)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    setSourceIndex(0)
    setLoaded(false)
  }, [title, posterUrl])

  const source = candidates[sourceIndex]
  const exhausted = !source || sourceIndex >= candidates.length

  return (
    <div
      className={`relative overflow-hidden bg-black ${className}`}
      style={{ background: `linear-gradient(145deg, ${from}, ${mid} 55%, ${to})` }}
    >
      {source && !exhausted ? (
        <>
          {!loaded && <div className="absolute inset-0 animate-pulse bg-white/[0.06]" />}
          <img
            src={source}
            alt={`${title} poster`}
            loading="lazy"
            decoding="async"
            onLoad={() => setLoaded(true)}
            onError={() => {
              setLoaded(false)
              setSourceIndex((value) => value + 1)
            }}
            className={`absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105 ${loaded ? 'opacity-100' : 'opacity-0'}`}
          />
        </>
      ) : (
        <div className="relative flex h-full flex-col items-center justify-center px-4 text-center">
          <Film className="mb-3 text-white/60" size={28} />
          <span className="text-4xl font-black tracking-widest text-white/95">{getPosterInitials(title)}</span>
          <p className="mt-3 line-clamp-3 text-sm font-bold text-white">{title}</p>
          <p className="mt-1 text-xs uppercase tracking-[0.2em] text-white/70">{genre || 'Movie'}</p>
        </div>
      )}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
      <div className="absolute left-3 top-3 rounded-md bg-black/65 px-2 py-1 text-[10px] font-black uppercase tracking-widest text-white backdrop-blur">
        MW
      </div>
    </div>
  )
}
