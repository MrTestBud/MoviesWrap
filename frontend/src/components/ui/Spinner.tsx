import { LoaderCircle } from 'lucide-react'

export default function Spinner({ label, className = '' }: { label?: string; className?: string }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 py-20 ${className}`} role="status" aria-live="polite">
      <LoaderCircle className="animate-spin text-brand" size={28} aria-hidden="true" />
      {label ? <p className="text-sm text-muted">{label}</p> : <span className="sr-only">Loading</span>}
    </div>
  )
}
