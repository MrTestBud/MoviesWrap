import { Star } from 'lucide-react'

/** Read-only 5-star display that supports fractional values. */
export default function RatingStars({ value, size = 14, className = '' }: { value: number; size?: number; className?: string }) {
  const clamped = Math.max(0, Math.min(5, value || 0))
  return (
    <span className={`relative inline-flex ${className}`} role="img" aria-label={`${clamped.toFixed(1)} out of 5 stars`}>
      <span className="flex gap-0.5 text-white/15">
        {Array.from({ length: 5 }).map((_, index) => (
          <Star key={index} size={size} fill="currentColor" strokeWidth={0} />
        ))}
      </span>
      <span className="absolute inset-0 flex gap-0.5 overflow-hidden text-brand" style={{ width: `${(clamped / 5) * 100}%` }}>
        {Array.from({ length: 5 }).map((_, index) => (
          <Star key={index} size={size} fill="currentColor" strokeWidth={0} className="shrink-0" />
        ))}
      </span>
    </span>
  )
}
