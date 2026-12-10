import type { Review } from '../types/models'

export function formatRating(value: number | null | undefined): string {
  return Number.isFinite(value) && value ? Number(value).toFixed(1) : '–'
}

export function formatRuntime(minutes: number | null | undefined): string | null {
  if (!minutes || minutes <= 0) return null
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  if (!hours) return `${rest}m`
  return rest ? `${hours}h ${rest}m` : `${hours}h`
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count.toLocaleString()} ${count === 1 ? singular : plural}`
}

/** MongoDB ObjectIds start with a 4-byte creation timestamp. */
export function dateFromObjectId(id: string): Date | null {
  if (!/^[a-f\d]{24}$/i.test(id)) return null
  return new Date(parseInt(id.slice(0, 8), 16) * 1000)
}

export function reviewDate(review: Review): Date | null {
  if (review.createdAt) return new Date(review.createdAt)
  return dateFromObjectId(review.id)
}

const RELATIVE = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })
const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 365 * 24 * 3600],
  ['month', 30 * 24 * 3600],
  ['week', 7 * 24 * 3600],
  ['day', 24 * 3600],
  ['hour', 3600],
  ['minute', 60],
]

export function timeAgo(date: Date | null | undefined): string {
  if (!date || Number.isNaN(date.getTime())) return ''
  const seconds = Math.round((date.getTime() - Date.now()) / 1000)
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size) {
      return RELATIVE.format(Math.round(seconds / size), unit)
    }
  }
  return 'just now'
}

export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return ''
  const date = typeof value === 'string' ? new Date(value) : value
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('en', { year: 'numeric', month: 'long', day: 'numeric' })
}

export function youTubeEmbedUrl(url: string | null | undefined): string | null {
  if (!url) return null
  try {
    const parsed = new URL(url)
    let id: string | null = null
    if (parsed.hostname.includes('youtu.be')) {
      id = parsed.pathname.slice(1)
    } else if (parsed.hostname.includes('youtube.com')) {
      id = parsed.searchParams.get('v') ?? parsed.pathname.match(/\/(?:embed|shorts)\/([\w-]+)/)?.[1] ?? null
    }
    return id && /^[\w-]{6,}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0` : null
  } catch {
    return null
  }
}

export function trailerSearchUrl(title: string, year?: number | null): string {
  const query = `${title} ${year ?? ''} official trailer`.replace(/\s+/g, ' ').trim()
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`
}
