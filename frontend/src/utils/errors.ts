import axios from 'axios'

/** Turns any thrown value from an API call into a short, user-facing message. */
export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (!axios.isAxiosError(error)) {
    return error instanceof Error && error.message ? error.message : fallback
  }

  if (!error.response) {
    if (error.code === 'ECONNABORTED') {
      return 'The server took too long to respond. Please try again.'
    }
    return "Can't reach the MovieWrap server. Check your connection and try again."
  }

  const status = error.response.status
  const backendMessage = readBackendMessage(error.response.data)

  if (backendMessage && status < 500) {
    return backendMessage
  }
  if (status === 401) return 'Please log in to continue.'
  if (status === 403) return "You don't have permission to do that."
  if (status === 404) return 'We couldn’t find what you were looking for.'
  if (status === 429) return 'Too many attempts. Please wait a moment and try again.'
  if (status >= 500) return 'Something went wrong on the server. Please try again.'
  return fallback
}

export function getApiStatus(error: unknown): number | undefined {
  return axios.isAxiosError(error) ? error.response?.status : undefined
}

export function getFieldErrors(error: unknown): Record<string, string> {
  if (axios.isAxiosError(error)) {
    const data: unknown = error.response?.data
    if (data && typeof data === 'object' && 'errors' in data) {
      const errors = (data as { errors?: unknown }).errors
      if (errors && typeof errors === 'object') {
        return errors as Record<string, string>
      }
    }
  }
  return {}
}

function readBackendMessage(data: unknown): string | null {
  if (typeof data === 'string') {
    const trimmed = data.trim()
    return trimmed.length > 0 && trimmed.length < 300 && !trimmed.startsWith('<') ? trimmed : null
  }
  if (data && typeof data === 'object' && 'message' in data) {
    const message = (data as { message?: unknown }).message
    if (typeof message === 'string' && message.trim().length > 0) {
      return message
    }
  }
  return null
}
