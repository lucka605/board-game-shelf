import { useEffect, useRef } from 'react'
import { Trash2 } from 'lucide-react'
export default function ConfirmDialog({
  title,
  busy,
  onCancel,
  onConfirm,
}: {
  title: string
  busy: boolean
  onCancel: () => void
  onConfirm: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-labelledby="delete-title"
      aria-describedby="delete-description"
      onCancel={(event) => {
        event.preventDefault()
        if (!busy) onCancel()
      }}
    >
      <div className="dialog-content">
        <span className="danger-icon">
          <Trash2 />
        </span>
        <h2 id="delete-title">Remove this game?</h2>
        <p id="delete-description">
          “{title}” will be permanently removed from your shelf, including its
          rating and lending information.
        </p>
        <div className="form-actions">
          <button autoFocus disabled={busy} onClick={onCancel}>
            Cancel
          </button>
          <button className="danger" disabled={busy} onClick={onConfirm}>
            {busy ? 'Deleting…' : 'Delete game'}
          </button>
        </div>
      </div>
    </dialog>
  )
}
