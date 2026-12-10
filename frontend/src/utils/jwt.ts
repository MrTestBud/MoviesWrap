import type { Role } from '../types/models'

export interface JwtPayload {
  sub?: string
  exp?: number
  iat?: number
  role?: string
}

export function decodeJwt(token: string): JwtPayload | null {
  try {
    const parts = token.split('.')
    if (parts.length < 2) {
      return null
    }
    const normalized = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=')
    const bytes = Uint8Array.from(atob(padded), (char) => char.charCodeAt(0))
    return JSON.parse(new TextDecoder().decode(bytes)) as JwtPayload
  } catch {
    return null
  }
}

export function getJwtExpiry(token: string): number | null {
  const payload = decodeJwt(token)
  return payload?.exp ? payload.exp * 1000 : null
}

export function isJwtExpired(token: string): boolean {
  const expiry = getJwtExpiry(token)
  return expiry !== null && expiry <= Date.now()
}

export function getUsernameFromToken(token: string): string | null {
  return decodeJwt(token)?.sub ?? null
}

export function getRoleFromToken(token: string): Role {
  return decodeJwt(token)?.role === 'ADMIN' ? 'ADMIN' : 'USER'
}
