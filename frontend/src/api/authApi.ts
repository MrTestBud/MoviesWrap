import type { AuthResponse } from '../types/models'
import apiClient from './apiClient'

export async function registerUser(username: string, password: string): Promise<AuthResponse> {
  const response = await apiClient.post<AuthResponse>('/auth/register', { username, password })
  return response.data
}

export async function loginUser(username: string, password: string): Promise<AuthResponse> {
  const response = await apiClient.post<AuthResponse>('/auth/login', { username, password })
  if (!response.data?.token) {
    throw new Error('Login succeeded but no token was returned.')
  }
  return response.data
}
