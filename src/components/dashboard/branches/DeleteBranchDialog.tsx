'use client'

import { Modal } from '@/components/ui/modal/Modal'
import type { Branch } from '@/features/branches/types'

interface DeleteBranchDialogProps {
  isOpen: boolean
  onClose: () => void
  branch: Branch | null
  onConfirm: () => Promise<void>
  isDeleting?: boolean
  error?: string | null
}

export function DeleteBranchDialog({
  isOpen,
  onClose,
  branch,
  onConfirm,
  isDeleting,
  error,
}: DeleteBranchDialogProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Eliminar sucursal"
      variant="danger"
      size="sm"
      closeOnOverlayClick={!isDeleting}
    >
      <div className="flex flex-col gap-4">
        <p className="text-sm text-muted-foreground">
          ¿Estás seguro que querés eliminar{' '}
          <span className="font-semibold text-foreground">{branch?.name}</span>? Esta acción no se
          puede deshacer.
        </p>

        {error && (
          <div className="rounded-lg bg-destructive/10 border border-destructive/20 px-3 py-2.5 text-sm text-destructive">
            {error}
          </div>
        )}

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="h-9 px-4 text-sm rounded-md border border-border text-espresso-mid/70 hover:bg-espresso-mid/[0.06] transition-colors disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="h-9 px-4 text-sm rounded-md bg-destructive text-white hover:bg-destructive/90 transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {isDeleting && <SpinnerIcon />}
            Eliminar
          </button>
        </div>
      </div>
    </Modal>
  )
}

function SpinnerIcon() {
  return (
    <svg
      className="animate-spin"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  )
}
