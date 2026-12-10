import { useState } from 'react'
import { Star } from 'lucide-react'

const LABELS = ['', 'Awful', 'Meh', 'Good', 'Great', 'Masterpiece']

export default function StarInput({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  const [hover, setHover] = useState(0)
  const shown = hover || value

  return (
    <div className="flex items-center gap-3">
      <div className="flex" role="radiogroup" aria-label="Rating" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={value === star}
            aria-label={`${star} star${star === 1 ? '' : 's'} – ${LABELS[star]}`}
            onMouseEnter={() => setHover(star)}
            onFocus={() => setHover(star)}
            onBlur={() => setHover(0)}
            onClick={() => onChange(star)}
            className="rounded-md p-1 transition-transform hover:scale-110"
          >
            <Star
              size={28}
              strokeWidth={1.5}
              className={star <= shown ? 'text-brand' : 'text-white/25'}
              fill={star <= shown ? 'currentColor' : 'none'}
            />
          </button>
        ))}
      </div>
      <span className="min-w-24 text-sm font-medium text-muted">{shown ? LABELS[shown] : 'Tap to rate'}</span>
    </div>
  )
}
