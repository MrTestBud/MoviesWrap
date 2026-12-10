import type { UserProfile } from '../types/models'
import apiClient from './apiClient'

export async function getProfile(): Promise<UserProfile> {
  const response = await apiClient.get<UserProfile>('/users/me')
  return response.data
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  await apiClient.put('/users/me/password', { currentPassword, newPassword })
}

export async function getWatchlist(): Promise<string[]> {
  const response = await apiClient.get<string[]>('/users/me/watchlist')
  return response.data
}

export async function addToWatchlist(movieId: string): Promise<string[]> {
  const response = await apiClient.post<string[]>(`/users/me/watchlist/${encodeURIComponent(movieId)}`)
  return response.data
}

export async function removeFromWatchlist(movieId: string): Promise<string[]> {
  const response = await apiClient.delete<string[]>(`/users/me/watchlist/${encodeURIComponent(movieId)}`)
  return response.data
}
