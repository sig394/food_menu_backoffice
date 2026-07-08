'use client'

import { useState, useEffect, useCallback } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { QRCodeSVG } from 'qrcode.react'
import { Modal } from '@/components/ui/modal/Modal'
import { Input } from '@/components/ui/input/Input'
import { Skeleton } from '@/components/ui/skeleton/Skeleton'
import { tableService } from '@/features/tables/table.service'
import { ApiError } from '@/lib/api/errors'
import { cn } from '@/lib/utils'
import type { Branch } from '@/features/branches/types'
import type { Table, CreateTableDto, UpdateTableDto } from '@/features/tables/types'

// ── Types ──────────────────────────────────────────────────────────────────

type ModalView =
  | { type: 'list' }
  | { type: 'form'; table: Table | null }
  | { type: 'delete'; table: Table }

// ── Form schema ────────────────────────────────────────────────────────────

const tableSchema = z.object({
  name: z.string().min(1, 'El nombre es requerido').max(100, 'Máximo 100 caracteres'),
  capacity: z.coerce
    .number({ invalid_type_error: 'Ingresá un número' })
    .int('Solo números enteros')
    .min(1, 'Mínimo 1 persona')
    .max(50, 'Máximo 50 personas'),
  isActive: z.boolean(),
})

type TableFormValues = z.infer<typeof tableSchema>

// ── Props ──────────────────────────────────────────────────────────────────

interface TablesModalProps {
  isOpen: boolean
  onClose: () => void
  branch: Branch | null
}

// ── Component ──────────────────────────────────────────────────────────────

export function TablesModal({ isOpen, onClose, branch }: TablesModalProps) {
  const [tables, setTables] = useState<Table[]>([])
  const [loading, setLoading] = useState(false)
  const [view, setView] = useState<ModalView>({ type: 'list' })
  const [showQrFor, setShowQrFor] = useState<Table | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [togglingId, setTogglingId] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!branch) return
    setLoading(true)
    try {
      const data = await tableService.list(branch.id)
      setTables(data)
    } finally {
      setLoading(false)
    }
  }, [branch])

  useEffect(() => {
    if (isOpen && branch) load()
  }, [isOpen, branch, load])

  useEffect(() => {
    if (!isOpen) {
      setView({ type: 'list' })
      setTables([])
      setShowQrFor(null)
    }
  }, [isOpen])

  const goBack = () => {
    setView({ type: 'list' })
    setDeleteError(null)
  }

  // ── Toggle ───────────────────────────────────────────────────────────────

  const handleToggle = async (table: Table) => {
    setTogglingId(table.id)
    try {
      const updated = await tableService.update(table.id, { isActive: !table.isActive })
      setTables((prev) => prev.map((t) => (t.id === updated.id ? updated : t)))
    } finally {
      setTogglingId(null)
    }
  }

  // ── Delete ───────────────────────────────────────────────────────────────

  const handleDelete = async () => {
    if (view.type !== 'delete') return
    setIsDeleting(true)
    setDeleteError(null)
    try {
      await tableService.remove(view.table.id)
      setTables((prev) => prev.filter((t) => t.id !== view.table.id))
      goBack()
    } catch (error) {
      setDeleteError(
        error instanceof ApiError && error.statusCode === 403
          ? 'No tenés permiso para eliminar esta mesa.'
          : 'Ocurrió un error. Intentá de nuevo.',
      )
    } finally {
      setIsDeleting(false)
    }
  }

  // ── Modal title ──────────────────────────────────────────────────────────

  const title = showQrFor
    ? 'Código QR'
    : view.type === 'form'
      ? view.table
        ? 'Editar mesa'
        : 'Nueva mesa'
      : view.type === 'delete'
        ? 'Eliminar mesa'
        : `Mesas — ${branch?.name ?? ''}`

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="lg"
      closeOnOverlayClick={!isSaving && !isDeleting}
    >
      {view.type === 'list' && !showQrFor && (
        <ListView
          tables={tables}
          loading={loading}
          togglingId={togglingId}
          onAdd={() => setView({ type: 'form', table: null })}
          onEdit={(t) => setView({ type: 'form', table: t })}
          onToggle={handleToggle}
          onDelete={(t) => {
            setDeleteError(null)
            setView({ type: 'delete', table: t })
          }}
          onShowQr={(t) => setShowQrFor(t)}
        />
      )}

      {showQrFor && <QrCodeView table={showQrFor} onClose={() => setShowQrFor(null)} />}

      {view.type === 'form' && (
        <FormView
          table={view.table}
          branchId={branch?.id ?? ''}
          isSaving={isSaving}
          setIsSaving={setIsSaving}
          onSaved={(saved) => {
            setTables((prev) =>
              view.table ? prev.map((t) => (t.id === saved.id ? saved : t)) : [...prev, saved],
            )
            goBack()
          }}
          onCancel={goBack}
        />
      )}

      {view.type === 'delete' && (
        <DeleteView
          table={view.table}
          isDeleting={isDeleting}
          error={deleteError}
          onConfirm={handleDelete}
          onCancel={goBack}
        />
      )}
    </Modal>
  )
}

// ── List view ──────────────────────────────────────────────────────────────

function ListView({
  tables,
  loading,
  togglingId,
  onAdd,
  onEdit,
  onToggle,
  onDelete,
  onShowQr,
}: {
  tables: Table[]
  loading: boolean
  togglingId: string | null
  onAdd: () => void
  onEdit: (t: Table) => void
  onToggle: (t: Table) => void
  onDelete: (t: Table) => void
  onShowQr: (t: Table) => void
}) {
  return (
    <div className="flex flex-col gap-4">
      {/* Sub-header */}
      <div className="flex items-center justify-between">
        <span className="text-sm text-espresso-mid/50">
          {loading ? '…' : `${tables.length} ${tables.length === 1 ? 'mesa' : 'mesas'}`}
        </span>
        <button
          onClick={onAdd}
          className="flex items-center gap-1.5 h-8 px-3 text-xs rounded-lg bg-terra text-white hover:bg-terra/90 transition-colors font-medium"
        >
          <IconPlus /> Nueva mesa
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} variant="rectangular" height={52} className="w-full rounded-lg" />
          ))}
        </div>
      ) : tables.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-center">
          <div className="w-10 h-10 rounded-xl bg-terra/10 flex items-center justify-center mb-3">
            <IconTableIcon />
          </div>
          <p className="text-sm font-medium text-espresso/70 mb-0.5">Sin mesas</p>
          <p className="text-xs text-espresso-mid/45">Agregá la primera mesa a esta sucursal</p>
        </div>
      ) : (
        <div className="divide-y divide-border/60">
          {tables.map((table) => (
            <TableRow
              key={table.id}
              table={table}
              isToggling={togglingId === table.id}
              onEdit={onEdit}
              onToggle={onToggle}
              onDelete={onDelete}
              onShowQr={onShowQr}
            />
          ))}
        </div>
      )}
    </div>
  )
}

// ── Table row ──────────────────────────────────────────────────────────────

function TableRow({
  table,
  isToggling,
  onEdit,
  onToggle,
  onDelete,
  onShowQr,
}: {
  table: Table
  isToggling: boolean
  onEdit: (t: Table) => void
  onToggle: (t: Table) => void
  onDelete: (t: Table) => void
  onShowQr: (t: Table) => void
}) {
  return (
    <div
      className={cn(
        'flex items-center gap-3 py-3 transition-opacity',
        !table.isActive && 'opacity-60',
      )}
    >
      {/* Status dot */}
      <span
        className={cn(
          'w-2 h-2 rounded-full shrink-0',
          table.isActive ? 'bg-terra' : 'bg-espresso-mid/30',
        )}
      />

      {/* Name */}
      <span className="flex-1 text-sm font-medium text-espresso truncate">{table.name}</span>

      {/* Status badge */}
      <span
        className={cn(
          'text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0',
          table.isActive ? 'bg-terra/12 text-terra' : 'bg-espresso-mid/[0.08] text-espresso-mid/45',
        )}
      >
        {table.isActive ? 'Activa' : 'Inactiva'}
      </span>

      {/* Actions */}
      <div className="flex items-center gap-0.5 shrink-0">
        {table.qrUrl && (
          <RowBtn title="Ver QR" onClick={() => onShowQr(table)} hover="terra">
            <IconQr />
          </RowBtn>
        )}
        <RowBtn title="Editar" onClick={() => onEdit(table)} hover="terra">
          <IconEdit />
        </RowBtn>
        <RowBtn
          title={table.isActive ? 'Desactivar' : 'Activar'}
          onClick={() => onToggle(table)}
          disabled={isToggling}
          hover={table.isActive ? 'amber' : 'green'}
        >
          {table.isActive ? <IconPause /> : <IconPlay />}
        </RowBtn>
        <RowBtn title="Eliminar" onClick={() => onDelete(table)} hover="red">
          <IconTrash />
        </RowBtn>
      </div>
    </div>
  )
}

// ── Form view ──────────────────────────────────────────────────────────────

function FormView({
  table,
  branchId,
  isSaving,
  setIsSaving,
  onSaved,
  onCancel,
}: {
  table: Table | null
  branchId: string
  isSaving: boolean
  setIsSaving: (v: boolean) => void
  onSaved: (t: Table) => void
  onCancel: () => void
}) {
  const isEdit = !!table

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<TableFormValues>({
    resolver: zodResolver(tableSchema),
    defaultValues: { name: '', capacity: 2, isActive: true },
  })

  useEffect(() => {
    reset({
      name: table?.name ?? '',
      capacity: table?.capacity ?? 2,
      isActive: table?.isActive ?? true,
    })
  }, [table, reset])

  const isActive = watch('isActive')

  const onSubmit = async (values: TableFormValues) => {
    setIsSaving(true)
    try {
      if (isEdit) {
        const dto: UpdateTableDto = {
          name: values.name,
          capacity: values.capacity,
          isActive: values.isActive,
        }
        const updated = await tableService.update(table.id, dto)
        onSaved(updated)
      } else {
        const dto: CreateTableDto = { name: values.name, capacity: values.capacity }
        const created = await tableService.create(branchId, dto)
        onSaved(created)
      }
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <button
        type="button"
        onClick={onCancel}
        className="flex items-center gap-1.5 text-xs text-espresso-mid/50 hover:text-terra transition-colors w-fit -mt-1"
      >
        <IconChevronLeft /> Volver
      </button>

      <Input
        label="Nombre"
        placeholder="Ej. Mesa 1, Terraza A"
        required
        error={errors.name?.message}
        {...register('name')}
      />

      <Input
        label="Capacidad (personas)"
        type="number"
        placeholder="Ej. 4"
        required
        error={errors.capacity?.message}
        {...register('capacity')}
      />

      {isEdit && (
        <div className="flex items-center justify-between py-1">
          <div>
            <p className="text-sm font-medium text-foreground">Estado</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {isActive ? 'La mesa está activa' : 'La mesa está inactiva'}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={isActive}
            onClick={() => setValue('isActive', !isActive)}
            className={cn(
              'relative inline-flex h-5 w-9 shrink-0 rounded-full border-2 border-transparent',
              'transition-colors duration-200',
              isActive ? 'bg-terra' : 'bg-espresso-mid/20',
            )}
          >
            <span
              className={cn(
                'inline-block h-4 w-4 rounded-full bg-white shadow-sm transform transition-transform duration-200',
                isActive ? 'translate-x-4' : 'translate-x-0',
              )}
            />
          </button>
        </div>
      )}

      <div className="flex justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSaving}
          className="h-9 px-4 text-sm rounded-md border border-border text-espresso-mid/70 hover:bg-espresso-mid/[0.06] transition-colors disabled:opacity-50"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={isSaving}
          className="h-9 px-4 text-sm rounded-md bg-terra text-white hover:bg-terra/90 transition-colors disabled:opacity-50 flex items-center gap-2"
        >
          {isSaving && <SpinnerIcon />}
          {isEdit ? 'Guardar cambios' : 'Crear mesa'}
        </button>
      </div>
    </form>
  )
}

// ── Delete view ────────────────────────────────────────────────────────────

function DeleteView({
  table,
  isDeleting,
  error,
  onConfirm,
  onCancel,
}: {
  table: Table
  isDeleting: boolean
  error: string | null
  onConfirm: () => void
  onCancel: () => void
}) {
  return (
    <div className="flex flex-col gap-4">
      <button
        type="button"
        onClick={onCancel}
        className="flex items-center gap-1.5 text-xs text-espresso-mid/50 hover:text-terra transition-colors w-fit -mt-1"
      >
        <IconChevronLeft /> Volver
      </button>

      <p className="text-sm text-muted-foreground">
        ¿Estás seguro que querés eliminar{' '}
        <span className="font-semibold text-foreground">{table.name}</span>? Esta acción no se puede
        deshacer.
      </p>

      {error && (
        <div className="rounded-lg bg-destructive/10 border border-destructive/20 px-3 py-2.5 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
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
  )
}

// ── QR Code view ───────────────────────────────────────────────────────────

function QrCodeView({ table, onClose }: { table: Table; onClose: () => void }) {
  return (
    <div className="flex flex-col gap-4 items-center">
      <button
        type="button"
        onClick={onClose}
        className="flex items-center gap-1.5 text-xs text-espresso-mid/50 hover:text-terra transition-colors w-fit -mt-1 self-start"
      >
        <IconChevronLeft /> Volver
      </button>

      <h3 className="text-lg font-semibold text-espresso">{table.name}</h3>

      <div className="p-4 bg-white rounded-lg border border-border/60">
        <QRCodeSVG value={table.qrUrl ?? ''} size={256} />
      </div>

      <p className="text-xs text-espresso-mid/60 text-center max-w-xs">
        Escaneá este código para acceder directamente al menú de esta mesa.
      </p>
    </div>
  )
}

// ── Row button ─────────────────────────────────────────────────────────────

function RowBtn({
  children,
  hover,
  disabled,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  hover: 'terra' | 'amber' | 'green' | 'red'
}) {
  const colors = {
    terra: 'hover:text-terra hover:bg-terra/[0.08]',
    amber: 'hover:text-amber-600 hover:bg-amber-50',
    green: 'hover:text-green-600 hover:bg-green-50',
    red: 'hover:text-destructive hover:bg-destructive/[0.08]',
  }[hover]

  return (
    <button
      {...props}
      disabled={disabled}
      className={cn(
        'p-[6px] rounded-md text-espresso-mid/40 transition-colors',
        'disabled:opacity-40 disabled:pointer-events-none',
        colors,
      )}
    >
      {children}
    </button>
  )
}

// ── Icons ──────────────────────────────────────────────────────────────────

function IconPlus() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    >
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  )
}

function IconTableIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="text-terra"
    >
      <rect x="3" y="3" width="7" height="7" />
      <rect x="14" y="3" width="7" height="7" />
      <rect x="14" y="14" width="7" height="7" />
      <rect x="3" y="14" width="7" height="7" />
    </svg>
  )
}

function IconQr() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="3" width="6" height="6" />
      <path d="M15 3h6v6h-6z" />
      <rect x="3" y="15" width="6" height="6" />
      <path d="M15 15h6v6h-6z" />
    </svg>
  )
}

function IconEdit() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  )
}

function IconPause() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="10" y1="15" x2="10" y2="9" />
      <line x1="14" y1="15" x2="14" y2="9" />
    </svg>
  )
}

function IconPlay() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <polygon points="10 8 16 12 10 16 10 8" />
    </svg>
  )
}

function IconTrash() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
  )
}

function IconChevronLeft() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <polyline points="15 18 9 12 15 6" />
    </svg>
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
