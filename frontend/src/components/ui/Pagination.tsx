import { ChevronLeft, ChevronRight } from 'lucide-react'

function pageItems(current: number, total: number): (number | 'gap')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i)
  const items: (number | 'gap')[] = [0]
  const start = Math.max(1, current - 1)
  const end = Math.min(total - 2, current + 1)
  if (start > 1) items.push('gap')
  for (let i = start; i <= end; i += 1) items.push(i)
  if (end < total - 2) items.push('gap')
  items.push(total - 1)
  return items
}

/** Zero-based pagination control. */
export default function Pagination({
  page,
  totalPages,
  onChange,
  disabled = false,
}: {
  page: number
  totalPages: number
  onChange: (page: number) => void
  disabled?: boolean
}) {
  if (totalPages <= 1) return null

  return (
    <nav className="flex items-center justify-center gap-1" aria-label="Pagination">
      <button
        type="button"
        className="btn btn-ghost btn-icon btn-sm"
        disabled={disabled || page === 0}
        onClick={() => onChange(page - 1)}
        aria-label="Previous page"
      >
        <ChevronLeft size={16} />
      </button>
      {pageItems(page, totalPages).map((item, index) =>
        item === 'gap' ? (
          <span key={`gap-${index}`} className="px-1 text-subtle">
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            disabled={disabled}
            onClick={() => onChange(item)}
            aria-current={item === page ? 'page' : undefined}
            className={`btn btn-sm min-w-8 px-2 ${item === page ? 'btn-primary' : 'btn-ghost'}`}
          >
            {item + 1}
          </button>
        ),
      )}
      <button
        type="button"
        className="btn btn-ghost btn-icon btn-sm"
        disabled={disabled || page >= totalPages - 1}
        onClick={() => onChange(page + 1)}
        aria-label="Next page"
      >
        <ChevronRight size={16} />
      </button>
    </nav>
  )
}
