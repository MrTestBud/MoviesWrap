import apiClient from './apiClient'

export async function getWatchlist(): Promise<string[]> {
  const response = await apiClient.get<string[]>('/users/me/watchlist')
  return response.data
}
export async function addToWatchlist(movieId: string): Promise<string[]> {
  const response = await apiClient.post<string[]>(`/users/me/watchlist/${movieId}`)
  return response.data
}
export async function removeFromWatchlist(movieId: string): Promise<string[]> {
  const response = await apiClient.delete<string[]>(`/users/me/watchlist/${movieId}`)
  return response.data
}
