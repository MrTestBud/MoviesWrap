import { useEffect } from 'react'

export function usePageTitle(title?: string | null) {
  useEffect(() => {
    document.title = title ? `${title} · MovieWrap` : 'MovieWrap · Discover, rate and review movies'
  }, [title])
}
