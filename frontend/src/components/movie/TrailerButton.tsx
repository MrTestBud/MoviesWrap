import { useState } from 'react'
import { Play } from 'lucide-react'
import Modal from '../ui/Modal'
import { trailerSearchUrl, youTubeEmbedUrl } from '../../utils/format'

/** Plays YouTube trailers in a modal; otherwise opens a YouTube search in a new tab. */
export default function TrailerButton({
  title,
  year,
  trailerUrl,
  className = 'btn btn-secondary',
}: {
  title: string
  year?: number | null
  trailerUrl?: string | null
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const embed = youTubeEmbedUrl(trailerUrl)

  if (!embed) {
    return (
      <a href={trailerUrl || trailerSearchUrl(title, year)} target="_blank" rel="noreferrer" className={className}>
        <Play size={16} fill="currentColor" /> Trailer
      </a>
    )
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>
        <Play size={16} fill="currentColor" /> Play trailer
      </button>
      <Modal open={open} title={`${title} trailer`} onClose={() => setOpen(false)} size="xl" bare>
        <div className="aspect-video w-full bg-black">
          {open ? (
            <iframe
              src={embed}
              title={`${title} trailer`}
              className="h-full w-full"
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
            />
          ) : null}
        </div>
      </Modal>
    </>
  )
}
