import { useState } from 'react'
import type { FormEvent } from 'react'
import type { Movie, MovieInput } from '../../types/models'
import { getFieldErrors, getApiErrorMessage } from '../../utils/errors'
import ErrorMessage from '../ui/ErrorMessage'
import MoviePoster from '../movie/MoviePoster'

interface FormState {
  title: string
  genre: string
  description: string
  releaseYear: string
  runtimeMinutes: string
  director: string
  cast: string
  posterUrl: string
  trailerUrl: string
}

function toState(movie?: Movie | null): FormState {
  return {
    title: movie?.title ?? '',
    genre: movie?.genre ?? '',
    description: movie?.description ?? '',
    releaseYear: movie?.releaseYear ? String(movie.releaseYear) : '',
    runtimeMinutes: movie?.runtimeMinutes ? String(movie.runtimeMinutes) : '',
    director: movie?.director ?? '',
    cast: movie?.cast?.join(', ') ?? '',
    posterUrl: movie?.posterUrl ?? '',
    trailerUrl: movie?.trailerUrl ?? '',
  }
}

function toInput(state: FormState): MovieInput {
  const number = (value: string) => (value.trim() ? Number(value) : null)
  return {
    title: state.title.trim(),
    genre: state.genre.trim(),
    description: state.description.trim(),
    releaseYear: number(state.releaseYear),
    runtimeMinutes: number(state.runtimeMinutes),
    director: state.director.trim() || null,
    cast: state.cast.split(',').map((name) => name.trim()).filter(Boolean),
    posterUrl: state.posterUrl.trim() || null,
    trailerUrl: state.trailerUrl.trim() || null,
  }
}

export default function MovieForm({
  movie,
  genres,
  onSubmit,
  onCancel,
}: {
  movie?: Movie | null
  genres: string[]
  onSubmit: (input: MovieInput) => Promise<void>
  onCancel: () => void
}) {
  const [state, setState] = useState<FormState>(() => toState(movie))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  function set<K extends keyof FormState>(key: K, value: string) {
    setState((current) => ({ ...current, [key]: value }))
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setFieldErrors({})
    try {
      await onSubmit(toInput(state))
    } catch (err: unknown) {
      setFieldErrors(getFieldErrors(err))
      setError(getApiErrorMessage(err, 'Could not save this movie.'))
    } finally {
      setSaving(false)
    }
  }

  const field = (key: keyof FormState) => ({
    id: `movie-${key}`,
    value: state[key],
    'aria-invalid': fieldErrors[key] ? true : undefined,
    onChange: (event: { target: { value: string } }) => set(key, event.target.value),
  })

  const fieldError = (key: string) => (fieldErrors[key] ? <p className="mt-1 text-xs text-red-300">{fieldErrors[key]}</p> : null)

  return (
    <form onSubmit={submit} className="grid gap-6 md:grid-cols-[1fr_180px]">
      <div className="space-y-4">
        <div>
          <label className="label" htmlFor="movie-title">Title *</label>
          <input className="input" required maxLength={200} {...field('title')} />
          {fieldError('title')}
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label" htmlFor="movie-genre">Genre *</label>
            <input className="input" required maxLength={40} list="genre-options" {...field('genre')} />
            <datalist id="genre-options">
              {genres.map((genre) => (
                <option key={genre} value={genre} />
              ))}
            </datalist>
            {fieldError('genre')}
          </div>
          <div>
            <label className="label" htmlFor="movie-releaseYear">Release year</label>
            <input className="input" type="number" min={1888} max={2100} {...field('releaseYear')} />
            {fieldError('releaseYear')}
          </div>
          <div>
            <label className="label" htmlFor="movie-runtimeMinutes">Runtime (min)</label>
            <input className="input" type="number" min={1} max={1000} {...field('runtimeMinutes')} />
            {fieldError('runtimeMinutes')}
          </div>
        </div>
        <div>
          <label className="label" htmlFor="movie-description">Description *</label>
          <textarea className="input" rows={4} required maxLength={2000} {...field('description')} />
          {fieldError('description')}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="movie-director">Director</label>
            <input className="input" maxLength={200} {...field('director')} />
          </div>
          <div>
            <label className="label" htmlFor="movie-cast">Cast</label>
            <input className="input" placeholder="Comma separated" {...field('cast')} />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="movie-posterUrl">Poster image URL</label>
          <input className="input" type="url" placeholder="https://image.tmdb.org/t/p/w500/…" {...field('posterUrl')} />
          <p className="hint">Use a direct image link (portrait 2:3 works best).</p>
        </div>
        <div>
          <label className="label" htmlFor="movie-trailerUrl">Trailer URL</label>
          <input className="input" type="url" placeholder="https://www.youtube.com/watch?v=…" {...field('trailerUrl')} />
          <p className="hint">YouTube links play inside MovieWrap; leave empty to link to a YouTube search.</p>
        </div>
        <ErrorMessage message={error} />
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onCancel} className="btn btn-ghost" disabled={saving}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : movie ? 'Save changes' : 'Add movie'}
          </button>
        </div>
      </div>
      <div className="order-first md:order-none">
        <p className="label">Preview</p>
        <MoviePoster title={state.title || 'Untitled'} posterUrl={state.posterUrl} className="aspect-[2/3] w-32 rounded-lg ring-1 ring-white/10 md:w-full" />
      </div>
    </form>
  )
}
