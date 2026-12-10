export type Role = 'USER' | 'ADMIN'

export interface Movie {
  id: string
  title: string
  genre: string
  description: string
  releaseYear?: number | null
  posterUrl?: string | null
  trailerUrl?: string | null
  runtimeMinutes?: number | null
  director?: string | null
  cast?: string[] | null
  averageRating: number
  totalReviews: number
  createdAt?: string | null
}

export interface MovieInput {
  title: string
  genre: string
  description: string
  releaseYear?: number | null
  posterUrl?: string | null
  trailerUrl?: string | null
  runtimeMinutes?: number | null
  director?: string | null
  cast?: string[]
}

export interface Review {
  id: string
  movieId: string
  reviewerName: string
  rating: number
  comment: string
  createdAt?: string | null
  updatedAt?: string | null
  likedBy?: string[] | null
}

export interface ReviewWithMovie extends Review {
  movie?: Movie
}

export interface AuthResponse {
  token: string
  username: string
  role: Role
}

export interface UserSession {
  username: string
  role: Role
}

export interface UserProfile {
  username: string
  role: Role
  memberSince?: string | null
  reviewCount: number
  watchlistCount: number
  averageRatingGiven: number
  helpfulVotesReceived: number
}

export interface PageResponse<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
  first: boolean
  last: boolean
}

export interface Stats {
  movies: number
  reviews: number
  members: number
  genres: number
}

export type MovieSort = 'rating' | 'popular' | 'newest' | 'oldest' | 'title' | 'added' | 'lowest'
export type ReviewSort = 'newest' | 'oldest' | 'highest' | 'lowest' | 'helpful'
