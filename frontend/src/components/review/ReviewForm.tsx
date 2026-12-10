import { useState } from 'react'
import type { FormEvent } from 'react'
import ErrorMessage from '../ui/ErrorMessage'
import StarInput from './StarInput'

const MAX_LENGTH = 2000

export default function ReviewForm({
  title = 'Write a review',
  submitLabel = 'Post review',
  initialRating = 0,
  initialComment = '',
  loading,
  error,
  onSubmit,
  onCancel,
}: {
  title?: string
  submitLabel?: string
  initialRating?: number
  initialComment?: string
  loading: boolean
  error?: string
  onSubmit: (payload: { rating: number; comment: string }) => Promise<void> | void
  onCancel?: () => void
}) {
  const [rating, setRating] = useState(initialRating)
  const [comment, setComment] = useState(initialComment)
  const [localError, setLocalError] = useState('')

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!rating) {
      setLocalError('Pick a star rating first.')
      return
    }
    if (comment.trim().length < 2) {
      setLocalError('Write at least a couple of words.')
      return
    }
    setLocalError('')
    await onSubmit({ rating, comment: comment.trim() })
  }

  return (
    <form onSubmit={handleSubmit} className="card space-y-4 p-5">
      <h3 className="text-base font-semibold text-fg">{title}</h3>
      <StarInput value={rating} onChange={setRating} />
      <div>
        <label htmlFor="review-comment" className="sr-only">
          Your review
        </label>
        <textarea
          id="review-comment"
          rows={4}
          maxLength={MAX_LENGTH}
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          className="input resize-y"
          placeholder="What worked for you? What didn't? No spoilers, please."
        />
        <p className="hint text-right">
          {comment.length}/{MAX_LENGTH}
        </p>
      </div>
      <ErrorMessage message={localError || error} />
      <div className="flex justify-end gap-2">
        {onCancel ? (
          <button type="button" onClick={onCancel} className="btn btn-ghost" disabled={loading}>
            Cancel
          </button>
        ) : null}
        <button type="submit" disabled={loading} className="btn btn-primary">
          {loading ? 'Saving…' : submitLabel}
        </button>
      </div>
    </form>
  )
}
