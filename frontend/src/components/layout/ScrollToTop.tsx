import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/** Scrolls to the top when the page (path) changes; filters that only change ?query keep position. */
export default function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname])
  return null
}
