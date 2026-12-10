import { Link } from 'react-router-dom'
import { Clapperboard } from 'lucide-react'
import { usePageTitle } from '../hooks/usePageTitle'

export default function NotFoundPage() {
  usePageTitle('Page not found')
  return (
    <div className="container-page flex min-h-[65vh] flex-col items-center justify-center py-16 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-2xl bg-brand-soft text-brand">
        <Clapperboard size={30} />
      </span>
      <p className="eyebrow mt-6">404</p>
      <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-fg md:text-4xl">This scene got cut.</h1>
      <p className="mt-3 max-w-md text-muted">The page you're looking for doesn't exist or has moved.</p>
      <div className="mt-8 flex gap-3">
        <Link to="/" className="btn btn-primary">Go home</Link>
        <Link to="/movies" className="btn btn-secondary">Browse movies</Link>
      </div>
    </div>
  )
}
