import { useState } from 'react'
import { Film } from 'lucide-react'
import { getPosterCandidates, getPosterPalette } from '../../utils/poster'

export default function MoviePoster({
  title,
  posterUrl,
  className = '',
  eager = false,
}: {
  title: string
  posterUrl?: string | null
  className?: string
  eager?: boolean
}) {
  const candidates = getPosterCandidates(title, posterUrl)
  const key = candidates.join('|')
  const [state, setState] = useState({ key, index: 0, loaded: false })

  // Reset when the movie changes (render-time state adjustment, no effect needed).
  if (state.key !== key) {
    setState({ key, index: 0, loaded: false })
  }

  const source = candidates[state.index]
  const [from, to] = getPosterPalette(title)

  return (
    <div
      className={`relative overflow-hidden bg-surface-2 ${className}`}
      style={{ backgroundImage: `linear-gradient(160deg, ${from}, ${to})` }}
    >
      {source ? (
        <>
          {!state.loaded ? <div className="skeleton absolute inset-0 rounded-none" /> : null}
          <img
            key={source}
            src={source}
            alt={`${title} poster`}
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
            onLoad={() => setState((current) => ({ ...current, loaded: true }))}
            onError={() => setState((current) => ({ ...current, index: current.index + 1, loaded: false }))}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${state.loaded ? 'opacity-100' : 'opacity-0'}`}
          />
        </>
      ) : (
        <div className="flex h-full flex-col items-center justify-center gap-3 p-4 text-center">
          <Film className="text-white/50" size={26} aria-hidden="true" />
          <p className="line-clamp-3 text-sm leading-snug font-semibold text-white/90">{title}</p>
        </div>
      )}
    </div>
  )
}
