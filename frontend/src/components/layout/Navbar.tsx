import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Bookmark, ChevronDown, LogOut, Menu, Search, ShieldCheck, UserRound, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useWatchlist } from '../../context/WatchlistContext'
import { getInitials } from '../../utils/poster'
import Logo from './Logo'

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/movies', label: 'Movies' },
  { to: '/reviews', label: 'Reviews' },
  { to: '/about', label: 'About' },
]

function navClass({ isActive }: { isActive: boolean }) {
  return `rounded-md px-3 py-2 text-sm font-medium transition-colors ${isActive ? 'text-fg' : 'text-muted hover:text-fg'}`
}

function SearchForm({ onDone, autoFocus = false }: { onDone?: () => void; autoFocus?: boolean }) {
  const navigate = useNavigate()
  const [value, setValue] = useState('')

  function submit(event: FormEvent) {
    event.preventDefault()
    const q = value.trim()
    navigate(q ? `/movies?q=${encodeURIComponent(q)}` : '/movies')
    setValue('')
    onDone?.()
  }

  return (
    <form onSubmit={submit} role="search" className="relative w-full">
      <Search size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-subtle" />
      <input
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Search movies, directors, cast…"
        aria-label="Search movies"
        autoFocus={autoFocus}
        className="input h-10 rounded-full bg-surface-2/80 pl-9"
      />
    </form>
  )
}

function UserMenu() {
  const { user, isAdmin, logout } = useAuth()
  const { ids } = useWatchlist()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!open) return
    function onPointer(event: PointerEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false)
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (!user) return null

  const item = 'flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm text-muted hover:bg-white/[0.06] hover:text-fg'

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex items-center gap-2 rounded-full border border-line-strong bg-surface-2 py-1 pr-2.5 pl-1 text-sm text-fg hover:border-white/25"
      >
        <span className="grid h-7 w-7 place-items-center rounded-full bg-brand text-xs font-bold text-black">{getInitials(user.username)}</span>
        <span className="hidden max-w-28 truncate font-medium lg:inline">{user.username}</span>
        <ChevronDown size={14} className="text-subtle" />
      </button>
      {open ? (
        <div role="menu" className="absolute right-0 mt-2 w-56 animate-fade-in rounded-xl border border-line-strong bg-surface p-1.5 shadow-2xl shadow-black/60">
          <div className="px-3 py-2">
            <p className="truncate text-sm font-semibold text-fg">{user.username}</p>
            <p className="text-xs text-subtle">{isAdmin ? 'Administrator' : 'Member'}</p>
          </div>
          <div className="my-1 h-px bg-line" />
          <Link role="menuitem" to="/dashboard" className={item} onClick={() => setOpen(false)}>
            <UserRound size={16} /> Profile & reviews
          </Link>
          <Link role="menuitem" to="/watchlist" className={item} onClick={() => setOpen(false)}>
            <Bookmark size={16} /> Watchlist
            {ids.length ? <span className="ml-auto text-xs text-subtle">{ids.length}</span> : null}
          </Link>
          {isAdmin ? (
            <Link role="menuitem" to="/admin" className={item} onClick={() => setOpen(false)}>
              <ShieldCheck size={16} /> Manage movies
            </Link>
          ) : null}
          <div className="my-1 h-px bg-line" />
          <button
            role="menuitem"
            type="button"
            className={item}
            onClick={() => {
              setOpen(false)
              logout()
              navigate('/')
            }}
          >
            <LogOut size={16} /> Log out
          </button>
        </div>
      ) : null}
    </div>
  )
}

export default function Navbar() {
  const { isAuthenticated, isAdmin, user, logout } = useAuth()
  const { ids } = useWatchlist()
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  // Close the mobile menu whenever the route changes.
  const [lastPath, setLastPath] = useState(location.pathname)
  if (lastPath !== location.pathname) {
    setLastPath(location.pathname)
    setMobileOpen(false)
  }

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-bg/80 backdrop-blur-xl">
      <nav className="container-page flex h-16 items-center gap-4" aria-label="Main">
        <Link to="/" className="shrink-0" aria-label="MovieWrap home">
          <Logo />
        </Link>

        <div className="hidden items-center md:flex">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={navClass}>
              {link.label}
            </NavLink>
          ))}
        </div>

        <div className="ml-auto hidden w-full max-w-xs lg:block">
          <SearchForm />
        </div>

        <div className="ml-auto hidden items-center gap-2 md:flex lg:ml-0">
          {isAuthenticated ? (
            <>
              <NavLink to="/watchlist" className="btn btn-ghost btn-sm relative" aria-label="Watchlist">
                <Bookmark size={16} />
                <span className="hidden xl:inline">Watchlist</span>
                {ids.length ? (
                  <span className="grid h-4 min-w-4 place-items-center rounded-full bg-brand px-1 text-[10px] font-bold text-black">{ids.length}</span>
                ) : null}
              </NavLink>
              <UserMenu />
            </>
          ) : (
            <>
              <Link to="/login" state={{ from: location.pathname + location.search }} className="btn btn-ghost btn-sm">
                Log in
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Sign up
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="btn btn-ghost btn-icon ml-auto md:hidden"
          onClick={() => setMobileOpen((value) => !value)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {mobileOpen ? (
        <div className="animate-fade-in border-t border-line bg-bg md:hidden">
          <div className="container-page space-y-1 py-4">
            <div className="pb-3">
              <SearchForm onDone={() => setMobileOpen(false)} />
            </div>
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) => `block rounded-lg px-3 py-2.5 text-[15px] ${isActive ? 'bg-white/[0.06] text-fg' : 'text-muted'}`}
              >
                {link.label}
              </NavLink>
            ))}
            <div className="my-2 h-px bg-line" />
            {isAuthenticated ? (
              <>
                <Link to="/watchlist" className="flex items-center justify-between rounded-lg px-3 py-2.5 text-[15px] text-muted">
                  Watchlist {ids.length ? <span className="text-xs text-subtle">{ids.length}</span> : null}
                </Link>
                <Link to="/dashboard" className="block rounded-lg px-3 py-2.5 text-[15px] text-muted">
                  Profile ({user?.username})
                </Link>
                {isAdmin ? (
                  <Link to="/admin" className="block rounded-lg px-3 py-2.5 text-[15px] text-muted">
                    Manage movies
                  </Link>
                ) : null}
                <button
                  type="button"
                  onClick={() => {
                    logout()
                    navigate('/')
                  }}
                  className="block w-full rounded-lg px-3 py-2.5 text-left text-[15px] text-red-300"
                >
                  Log out
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Link to="/login" state={{ from: location.pathname + location.search }} className="btn btn-secondary">
                  Log in
                </Link>
                <Link to="/register" className="btn btn-primary">
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </header>
  )
}
