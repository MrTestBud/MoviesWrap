import Modal from './Modal'

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Delete',
  busy = false,
  onConfirm,
  onClose,
}: {
  open: boolean
  title: string
  message: string
  confirmLabel?: string
  busy?: boolean
  onConfirm: () => void
  onClose: () => void
}) {
  return (
    <Modal open={open} title={title} onClose={busy ? () => {} : onClose}>
      <p className="text-sm leading-relaxed text-muted">{message}</p>
      <div className="mt-6 flex justify-end gap-2">
        <button type="button" onClick={onClose} disabled={busy} className="btn btn-ghost">
          Cancel
        </button>
        <button type="button" onClick={onConfirm} disabled={busy} className="btn btn-danger">
          {busy ? 'Working…' : confirmLabel}
        </button>
      </div>
    </Modal>
  )
}
