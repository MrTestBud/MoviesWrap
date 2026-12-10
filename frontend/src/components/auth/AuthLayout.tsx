import type { ReactNode } from 'react'
import { Bookmark, MessageSquareText, Star } from 'lucide-react'

const perks = [
  { icon: Star, text: 'Rate every movie you watch' },
  { icon: MessageSquareText, text: 'Write reviews and vote on helpful ones' },
  { icon: Bookmark, text: 'Keep a watchlist for movie night' },
]

export default function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="container-page grid min-h-[calc(100vh-4rem)] items-center gap-12 py-12 lg:grid-cols-2">
      <div className="hidden lg:block">
        <p className="eyebrow">MovieWrap</p>
        <h2 className="mt-4 text-5xl leading-[1.05] font-extrabold tracking-tight text-balance text-fg">
          Your taste in movies, <span className="text-brand">wrapped up.</span>
        </h2>
        <ul className="mt-8 space-y-4">
          {perks.map((perk) => (
            <li key={perk.text} className="flex items-center gap-3 text-muted">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand-soft text-brand">
                <perk.icon size={18} />
              </span>
              {perk.text}
            </li>
          ))}
        </ul>
      </div>
      <div className="card mx-auto w-full max-w-md p-6 shadow-2xl shadow-black/40 sm:p-8">
        <h1 className="text-2xl font-extrabold tracking-tight text-fg">{title}</h1>
        <p className="mt-1.5 text-sm text-muted">{subtitle}</p>
        <div className="mt-6">{children}</div>
      </div>
    </div>
  )
}
