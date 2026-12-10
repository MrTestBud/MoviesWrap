import { Link } from 'react-router-dom'
import Logo from './Logo'

const REPO_URL = 'https://github.com/MrTestBud/MoviesWrap'

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-line bg-surface/40">
      <div className="container-page grid gap-10 py-12 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
            Discover great films, read honest reviews from the community, rate what you watch and keep track of what to
            watch next.
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-subtle uppercase">Explore</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link to="/movies" className="text-muted hover:text-fg">All movies</Link></li>
            <li><Link to="/movies?sort=popular" className="text-muted hover:text-fg">Most reviewed</Link></li>
            <li><Link to="/reviews" className="text-muted hover:text-fg">Latest reviews</Link></li>
            <li><Link to="/about" className="text-muted hover:text-fg">About MovieWrap</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-subtle uppercase">Your account</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link to="/watchlist" className="text-muted hover:text-fg">Watchlist</Link></li>
            <li><Link to="/dashboard" className="text-muted hover:text-fg">Profile & reviews</Link></li>
            <li><a href={REPO_URL} target="_blank" rel="noreferrer" className="text-muted hover:text-fg">Source on GitHub</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-subtle sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} MovieWrap · Built by Lakshya Agrawal</p>
          <p>Poster images via TMDB and Wikipedia. Not endorsed by either.</p>
        </div>
      </div>
    </footer>
  )
}
