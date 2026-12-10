import type { Movie, MovieInput, MovieSort, PageResponse, Stats } from '../types/models'
import apiClient from './apiClient'

export interface BrowseParams {
  q?: string
  genre?: string
  minRating?: number
  sort?: MovieSort
  page?: number
  size?: number
}

export async function browseMovies(params: BrowseParams): Promise<PageResponse<Movie>> {
  const response = await apiClient.get<PageResponse<Movie>>('/movies/page', {
    params: {
      q: params.q || undefined,
      genre: params.genre || undefined,
      minRating: params.minRating || undefined,
      sort: params.sort ?? 'rating',
      page: params.page ?? 0,
      size: params.size ?? 12,
    },
  })
  return response.data
}

export async function getAllMovies(): Promise<Movie[]> {
  const response = await apiClient.get<Movie[]>('/movies')
  return response.data
}

export async function getMovieById(id: string): Promise<Movie> {
  const response = await apiClient.get<Movie>(`/movies/${encodeURIComponent(id)}`)
  return response.data
}

export async function getMoviesByIds(ids: string[]): Promise<Movie[]> {
  if (ids.length === 0) return []
  const response = await apiClient.get<Movie[]>('/movies/batch', { params: { ids: ids.join(',') } })
  return response.data
}

export async function getSimilarMovies(id: string, limit = 10): Promise<Movie[]> {
  const response = await apiClient.get<Movie[]>(`/movies/${encodeURIComponent(id)}/similar`, { params: { limit } })
  return response.data
}

export async function getGenres(): Promise<string[]> {
  const response = await apiClient.get<string[]>('/movies/genres')
  return response.data
}

export async function getStats(): Promise<Stats> {
  const response = await apiClient.get<Stats>('/stats')
  return response.data
}

export async function createMovie(movie: MovieInput): Promise<Movie> {
  const response = await apiClient.post<Movie>('/movies', movie)
  return response.data
}

export async function updateMovie(id: string, movie: MovieInput): Promise<Movie> {
  const response = await apiClient.put<Movie>(`/movies/${encodeURIComponent(id)}`, movie)
  return response.data
}

export async function deleteMovie(id: string): Promise<Movie> {
  const response = await apiClient.delete<Movie>(`/movies/${encodeURIComponent(id)}`)
  return response.data
}
