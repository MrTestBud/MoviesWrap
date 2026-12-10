import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Pencil, Plus, Search, Star, Trash2 } from 'lucide-react'
import { createMovie, deleteMovie, getAllMovies, getGenres, updateMovie } from '../api/movieApi'
import MovieForm from '../components/admin/MovieForm'
import MoviePoster from '../components/movie/MoviePoster'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import EmptyState from '../components/ui/EmptyState'
import ErrorMessage from '../components/ui/ErrorMessage'
import Modal from '../components/ui/Modal'
import Spinner from '../components/ui/Spinner'
import { useToast } from '../context/ToastContext'
import { usePageTitle } from '../hooks/usePageTitle'
import type { Movie, MovieInput } from '../types/models'
import { getApiErrorMessage } from '../utils/errors'
import { formatRating } from '../utils/format'

export default function AdminPage() {
  usePageTitle('Manage movies')
  const { notify } = useToast()
  const [params, setParams] = useSearchParams()
  const [movies, setMovies] = useState<Movie[]>([])
  const [genres, setGenres] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [creating, setCreating] = useState(false)
  const [pendingDelete, setPendingDelete] = useState<Movie | null>(null)
  const [deleting, setDeleting] = useState(false)

  const editId = params.get('edit')
  const editing = useMemo(() => movies.find((movie) => movie.id === editId) ?? null, [movies, editId])

  const load = useCallback(async () => {
    const [movieList, genreList] = await Promise.all([getAllMovies(), getGenres()])
    setMovies(movieList)
    setGenres(genreList)
  }, [])

  useEffect(() => {
    load()
      .catch((err: unknown) => setError(getApiErrorMessage(err, 'Unable to load the catalog.')))
      .finally(() => setLoading(false))
  }, [load])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return movies
    return movies.filter((movie) =>
      [movie.title, movie.genre, movie.director, String(movie.releaseYear ?? '')].some((value) => value?.toLowerCase().includes(q)),
    )
  }, [movies, query])

  function closeEditor() {
    setCreating(false)
    if (editId) {
      setParams((current) => {
        const next = new URLSearchParams(current)
        next.delete('edit')
        return next
      }, { replace: true })
    }
  }

  async function save(input: MovieInput) {
    if (editing) {
      const saved = await updateMovie(editing.id, input)
      setMovies((current) => current.map((movie) => (movie.id === saved.id ? saved : movie)))
      notify(`Saved “${saved.title}”.`, 'success')
    } else {
      const saved = await createMovie(input)
      setMovies((current) => [...current, saved].sort((a, b) => a.title.localeCompare(b.title)))
      notify(`Added “${saved.title}” to the catalog.`, 'success')
    }
    if (!genres.includes(input.genre)) setGenres((current) => [...current, input.genre].sort())
    closeEditor()
  }

  async function confirmDelete() {
    if (!pendingDelete) return
    setDeleting(true)
    try {
      await deleteMovie(pendingDelete.id)
      setMovies((current) => current.filter((movie) => movie.id !== pendingDelete.id))
      notify(`Deleted “${pendingDelete.title}”.`, 'success')
      setPendingDelete(null)
    } catch (err: unknown) {
      notify(getApiErrorMessage(err, 'Could not delete this movie.'), 'error')
    } finally {
      setDeleting(false)
    }
  }

  const editorOpen = creating || Boolean(editing)

  return (
    <div className="container-page py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Admin</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-fg">Manage movies</h1>
          <p className="mt-2 text-sm text-muted">{movies.length} movies in the catalog. Ratings update automatically from reviews.</p>
        </div>
        <button type="button" onClick={() => setCreating(true)} className="btn btn-primary">
          <Plus size={17} /> Add movie
        </button>
      </div>

      <div className="relative mt-6 max-w-md">
        <Search size={16} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-subtle" />
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Filter by title, genre, director or year" className="input pl-10" aria-label="Filter movies" />
      </div>

      <div className="mt-6">
        {loading ? (
          <Spinner label="Loading catalog…" />
        ) : error ? (
          <ErrorMessage message={error} />
        ) : filtered.length === 0 ? (
          <EmptyState title={movies.length ? 'No matches' : 'No movies yet'} description={movies.length ? 'Try a different filter.' : 'Add your first movie to get started.'} />
        ) : (
          <div className="card divide-y divide-line overflow-hidden">
            {filtered.map((movie) => (
              <div key={movie.id} className="flex items-center gap-4 px-4 py-3 hover:bg-white/[0.02]">
                <MoviePoster title={movie.title} posterUrl={movie.posterUrl} className="aspect-[2/3] w-10 shrink-0 rounded" />
                <div className="min-w-0 flex-1">
                  <Link to={`/movies/${movie.id}`} className="line-clamp-1 font-medium text-fg hover:text-brand">
                    {movie.title}
                  </Link>
                  <p className="text-xs text-subtle">{[movie.releaseYear, movie.genre, movie.director].filter(Boolean).join(' · ')}</p>
                </div>
                <div className="hidden w-28 text-right text-sm text-muted sm:block">
                  <span className="inline-flex items-center gap-1 text-fg">
                    <Star size={13} className="text-brand" fill="currentColor" strokeWidth={0} /> {formatRating(movie.averageRating)}
                  </span>
                  <p className="text-xs text-subtle">{movie.totalReviews} reviews</p>
                </div>
                <div className="flex gap-1">
                  <button type="button" onClick={() => setParams({ edit: movie.id }, { replace: true })} className="btn btn-ghost btn-icon btn-sm" aria-label={`Edit ${movie.title}`} title="Edit">
                    <Pencil size={15} />
                  </button>
                  <button type="button" onClick={() => setPendingDelete(movie)} className="btn btn-danger-ghost btn-icon btn-sm" aria-label={`Delete ${movie.title}`} title="Delete">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal open={editorOpen} title={editing ? `Edit “${editing.title}”` : 'Add a movie'} onClose={closeEditor} size="xl">
        {editorOpen ? <MovieForm key={editing?.id ?? 'new'} movie={editing} genres={genres} onSubmit={save} onCancel={closeEditor} /> : null}
      </Modal>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete movie?"
        message={pendingDelete ? `“${pendingDelete.title}” and its ${pendingDelete.totalReviews} review(s) will be permanently deleted and removed from every watchlist.` : ''}
        busy={deleting}
        onConfirm={() => void confirmDelete()}
        onClose={() => setPendingDelete(null)}
      />
    </div>
  )
}
