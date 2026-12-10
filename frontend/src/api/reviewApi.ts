import type { Review, ReviewSort } from '../types/models'
import apiClient from './apiClient'

export async function getReviewsByMovieId(movieId: string, sort: ReviewSort = 'newest'): Promise<Review[]> {
  const response = await apiClient.get<Review[]>(`/reviews/${encodeURIComponent(movieId)}`, { params: { sort } })
  return response.data
}

export async function getRatingDistribution(movieId: string): Promise<Record<number, number>> {
  const response = await apiClient.get<Record<number, number>>(`/reviews/${encodeURIComponent(movieId)}/distribution`)
  return response.data
}

export async function getRecentReviews(limit = 12): Promise<Review[]> {
  const response = await apiClient.get<Review[]>('/reviews/recent', { params: { limit } })
  return response.data
}

export async function getMyReviews(): Promise<Review[]> {
  const response = await apiClient.get<Review[]>('/reviews/me')
  return response.data
}

export async function createReview(payload: { movieId: string; rating: number; comment: string }): Promise<Review> {
  const response = await apiClient.post<Review>('/reviews', payload)
  return response.data
}

export async function updateReview(id: string, payload: { rating: number; comment: string }): Promise<Review> {
  const response = await apiClient.put<Review>(`/reviews/${encodeURIComponent(id)}`, payload)
  return response.data
}

export async function deleteReview(id: string): Promise<Review> {
  const response = await apiClient.delete<Review>(`/reviews/${encodeURIComponent(id)}`)
  return response.data
}

export async function toggleReviewLike(id: string): Promise<Review> {
  const response = await apiClient.post<Review>(`/reviews/${encodeURIComponent(id)}/like`)
  return response.data
}
