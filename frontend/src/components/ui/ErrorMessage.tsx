import { CircleAlert, RefreshCw } from 'lucide-react'

export default function ErrorMessage({ message, onRetry }: { message?: string | null; onRetry?: () => void }) {
  if (!message) {
    return null
  }

  return (
    <div
      className="flex items-start gap-3 rounded-lg border border-red-500/30 bg-red-500/[0.08] px-4 py-3 text-sm text-red-100"
      role="alert"
    >
      <CircleAlert size={18} className="mt-0.5 shrink-0 text-red-400" />
      <p className="flex-1 leading-relaxed">{message}</p>
      {onRetry ? (
        <button type="button" onClick={onRetry} className="btn btn-sm btn-ghost -my-1 text-red-100">
          <RefreshCw size={14} /> Retry
        </button>
      ) : null}
    </div>
  )
}
