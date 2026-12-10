import { Link } from 'react-router-dom'
import { Bookmark, Database, FileJson, KeyRound, Layout, MessageSquareText, Search, Server, ShieldCheck, Star } from 'lucide-react'
import { API_BASE_URL } from '../api/apiClient'
import { usePageTitle } from '../hooks/usePageTitle'

const features = [
  { icon: Search, title: 'Smart search', text: 'Find movies by title, director or cast and filter by genre and rating.' },
  { icon: Star, title: 'Honest ratings', text: 'One review per member per movie. Averages update instantly.' },
  { icon: MessageSquareText, title: 'Helpful reviews', text: 'Vote on the reviews that helped you decide, and sort by the best ones.' },
  { icon: Bookmark, title: 'Watchlist', text: 'Save movies for later and let MovieWrap pick one for movie night.' },
  { icon: ShieldCheck, title: 'Moderation', text: 'Admins curate the catalog and can remove abusive reviews.' },
  { icon: KeyRound, title: 'Secure accounts', text: 'BCrypt-hashed passwords, JWT sessions and login rate limiting.' },
]

const stack = [
  { icon: Layout, title: 'Frontend', detail: 'React 19 · TypeScript · Vite · Tailwind CSS' },
  { icon: Server, title: 'Backend', detail: 'Spring Boot 4 · Spring Security · REST' },
  { icon: Database, title: 'Database', detail: 'MongoDB' },
  { icon: FileJson, title: 'API docs', detail: 'OpenAPI / Swagger UI' },
]

const docsUrl = API_BASE_URL.startsWith('http')
  ? `${API_BASE_URL}/swagger-ui.html`
  : import.meta.env.DEV
    ? 'http://localhost:8080/swagger-ui.html'
    : null

export default function AboutPage() {
  usePageTitle('About')
  return (
    <div className="container-page max-w-5xl py-12">
      <p className="eyebrow">About</p>
      <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-balance text-fg md:text-5xl">
        A friendly place to discover and discuss movies.
      </h1>
      <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">
        MovieWrap is a full-stack movie discovery and review platform. Browse the catalog, read what other people
        thought, rate what you've watched and keep a watchlist for later.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/movies" className="btn btn-primary btn-lg">Browse movies</Link>
        <a href="https://github.com/MrTestBud/MoviesWrap" target="_blank" rel="noreferrer" className="btn btn-secondary btn-lg">
          View source on GitHub
        </a>
      </div>

      <section className="mt-16">
        <h2 className="section-title">What you can do</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <article key={feature.title} className="card p-5">
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-brand-soft text-brand">
                <feature.icon size={20} />
              </span>
              <h3 className="mt-4 font-semibold text-fg">{feature.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{feature.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-16">
        <h2 className="section-title">Built with</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {stack.map((item) => (
            <article key={item.title} className="card flex items-center gap-4 p-5">
              <item.icon className="shrink-0 text-brand" size={22} />
              <div>
                <h3 className="text-xs font-semibold tracking-wider text-subtle uppercase">{item.title}</h3>
                <p className="mt-0.5 font-medium text-fg">{item.detail}</p>
              </div>
            </article>
          ))}
        </div>
        {docsUrl ? (
          <p className="mt-6 text-sm text-muted">
            Developers can explore the REST API in the{' '}
            <a href={docsUrl} target="_blank" rel="noreferrer" className="link">
              interactive API docs
            </a>
            .
          </p>
        ) : null}
      </section>
    </div>
  )
}
