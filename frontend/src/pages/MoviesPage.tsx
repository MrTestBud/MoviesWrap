import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SearchX, X } from 'lucide-react'
import { browseMovies, getGenres } from '../api/movieApi'
import MovieGrid from '../components/movie/MovieGrid'
import EmptyState from '../components/ui/EmptyState'
import ErrorMessage from '../components/ui/ErrorMessage'
import Pagination from '../components/ui/Pagination'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { usePageTitle } from '../hooks/usePageTitle'
import type { Movie, MovieSort } from '../types/models'
import { getApiErrorMessage } from '../utils/errors'

const PAGE_SIZE = 18

const SORTS: { value: MovieSort; label: string }[] = [
  { value: 'rating', label: 'Highest rated' },
  { value: 'popular', label: 'Most reviewed' },
  { value: 'newest', label: 'Newest releases' },
  { value: 'oldest', label: 'Oldest releases' },
  { value: 'title', label: 'Title A–Z' },
  { value: 'added', label: 'Recently added' },
]

const RATINGS = [
  { value: 0, label: 'Any rating' },
  { value: 3, label: '3★ and up' },
  { value: 4, label: '4★ and up' },
  { value: 4.5, label: '4.5★ and up' },
]

function readSort(value: string | null): MovieSort {
  return SORTS.some((sort) => sort.value === value) ? (value as MovieSort) : 'rating'
}

export default function MoviesPage() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const genre = params.get('genre') ?? ''
  const sort = readSort(params.get('sort'))
  const minRating = Number(params.get('minRating') ?? 0) || 0
  const page = Math.max(0, (Number(params.get('page') ?? 1) || 1) - 1)

  const [searchInput, setSearchInput] = useState(q)
  const debouncedSearch = useDebouncedValue(searchInput.trim(), 350)
  const [genres, setGenres] = useState<string[]>([])
  const [movies, setMovies] = useState<Movie[]>([])
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  usePageTitle(q ? `Search: ${q}` : genre ? `${genre} movies` : 'Movies')

  const update = useCallback(
    (changes: Record<string, string | number | null>, resetPage = true) => {
      setParams(
        (current) => {
          const next = new URLSearchParams(current)
          for (const [key, value] of Object.entries(changes)) {
            if (value === null || value === '' || value === 0) next.delete(key)
            else next.set(key, String(value))
          }
          if (resetPage) next.delete('page')
          return next
        },
        { replace: true },
      )
    },
    [setParams],
  )

  // Keep the input in sync when the query changes from elsewhere (navbar search, back button).
  const [lastQ, setLastQ] = useState(q)
  if (lastQ !== q) {
    setLastQ(q)
    setSearchInput(q)
  }

  // Push the debounced search text into the URL.
  useEffect(() => {
    if (debouncedSearch !== q) {
      update({ q: debouncedSearch || null })
    }
  }, [debouncedSearch])

  useEffect(() => {
    getGenres()
      .then(setGenres)
      .catch(() => setGenres([]))
  }, [])

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    browseMovies({ q, genre, sort, minRating, page, size: PAGE_SIZE })
      .then((data) => {
        if (!active) return
        setMovies(data.content)
        setTotal(data.totalElements)
        setTotalPages(Math.max(1, data.totalPages))
      })
      .catch((err: unknown) => {
        if (!active) return
        setError(getApiErrorMessage(err, 'Unable to load movies.'))
        setMovies([])
      })
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [q, genre, sort, minRating, page, reloadKey])

  const hasFilters = Boolean(q || genre || minRating)
  const from = total === 0 ? 0 : page * PAGE_SIZE + 1
  const to = Math.min(total, (page + 1) * PAGE_SIZE)

  function clearAll() {
    setSearchInput('')
    setParams(sort === 'rating' ? {} : { sort }, { replace: true })
  }

  return (
    <div className="container-page py-10">
      <header>
        <p className="eyebrow">Catalog</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-fg md:text-4xl">
          {q ? `Results for “${q}”` : genre ? `${genre} movies` : 'Browse movies'}
        </h1>
        <p className="mt-2 text-sm text-muted">Search by title, director or cast, then narrow it down by genre and rating.</p>
      </header>

      <div className="sticky top-16 z-30 -mx-4 mt-6 border-b border-line bg-bg/90 px-4 py-4 backdrop-blur-xl sm:mx-0 sm:rounded-xl sm:border sm:bg-surface/90">
        <div className="grid gap-3 md:grid-cols-[1fr_200px_170px]">
          <div className="relative">
            <Search size={17} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-subtle" />
            <input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search movies, directors, cast…"
              aria-label="Search movies"
              className="input pr-10 pl-10"
            />
            {searchInput ? (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                className="absolute inset-y-0 right-0 grid w-10 place-items-center text-subtle hover:text-fg"
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            ) : null}
          </div>
          <select value={sort} onChange={(event) => update({ sort: event.target.value === 'rating' ? null : event.target.value })} className="input" aria-label="Sort movies">
            {SORTS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <select value={minRating} onChange={(event) => update({ minRating: Number(event.target.value) })} className="input" aria-label="Minimum rating">
            {RATINGS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {genres.length ? (
          <div className="scrollbar-none -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
            <button type="button" onClick={() => update({ genre: null })} className={`chip ${!genre ? 'chip-active' : ''}`}>
              All genres
            </button>
            {genres.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => update({ genre: item.toLowerCase() === genre.toLowerCase() ? null : item })}
                className={`chip ${item.toLowerCase() === genre.toLowerCase() ? 'chip-active' : ''}`}
              >
                {item}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className="mt-6 flex min-h-8 flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted" aria-live="polite">
          {loading ? 'Loading…' : total ? `Showing ${from}–${to} of ${total.toLocaleString()} movies` : 'No movies match'}
        </p>
        {hasFilters ? (
          <button type="button" onClick={clearAll} className="btn btn-ghost btn-sm">
            <X size={14} /> Clear filters
          </button>
        ) : null}
      </div>

      {error ? (
        <div className="mt-4">
          <ErrorMessage message={error} onRetry={() => setReloadKey((value) => value + 1)} />
        </div>
      ) : null}

      <div className="mt-5">
        {!loading && !error && movies.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No movies found"
            description={hasFilters ? 'Try a different search, another genre or a lower minimum rating.' : 'The catalog is empty for now.'}
            action={hasFilters ? <button type="button" onClick={clearAll} className="btn btn-primary">Clear filters</button> : undefined}
          />
        ) : (
          <MovieGrid movies={movies} loading={loading} skeletonCount={PAGE_SIZE} />
        )}
      </div>

      <div className="mt-10">
        <Pagination
          page={page}
          totalPages={totalPages}
          disabled={loading}
          onChange={(next) => {
            update({ page: next + 1 }, false)
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
        />
      </div>
    </div>
  )
}
