import { useSyncExternalStore } from 'react'
import { LoaderCircle } from 'lucide-react'
import { hasSlowRequests, subscribeSlowRequests } from '../../api/apiClient'

/** Explains slow first loads on free hosting (the API sleeps when idle). */
export default function ServerStatusBanner() {
  const slow = useSyncExternalStore(subscribeSlowRequests, hasSlowRequests, () => false)
  if (!slow) return null

  return (
    <div className="border-b border-brand/20 bg-brand-soft text-sm text-brand" role="status">
      <div className="container-page flex items-center gap-2 py-2">
        <LoaderCircle size={15} className="shrink-0 animate-spin" />
        <span>
          Waking up the server… The free hosting plan sleeps when idle, so the first load can take up to a minute.
        </span>
      </div>
    </div>
  )
}
