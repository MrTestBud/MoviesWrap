import { Clapperboard } from 'lucide-react'
export default function MovieWrapLogo({ compact = false }: { compact?: boolean }) {
  return <span className={`moviewrap-logo ${compact ? 'moviewrap-logo--compact' : ''}`} aria-label="MovieWrap">
    <Clapperboard className="moviewrap-logo__icon" strokeWidth={1.8} />
    <span className="moviewrap-logo__letters">MW</span>
  </span>
}
