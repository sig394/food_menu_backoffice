'use client'

import { useState, useEffect, useCallback } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Modal } from '@/components/ui/modal/Modal'
import { Input } from '@/components/ui/input/Input'
import { Skeleton } from '@/components/ui/skeleton/Skeleton'
import { categoryService } from '@/features/categories/category.service'
import { ApiError } from '@/lib/api/errors'
import { cn } from '@/lib/utils'
import type { Branch } from '@/features/branches/types'
import type { Category, CreateCategoryDto, UpdateCategoryDto } from '@/features/categories/types'

// ── Types ──────────────────────────────────────────────────────────────────

type ModalView =
  | { type: 'list' }
  | { type: 'form'; category: Category | null }
  | { type: 'delete'; category: Category }

// ── Form schema ────────────────────────────────────────────────────────────

const categorySchema = z.object({
  name: z.string().min(1, 'El nombre es requerido').max(100, 'Máximo 100 caracteres'),
  imageUrl: z.string().max(500, 'Máximo 500 caracteres').optional().or(z.literal('')),
  position: z.coerce
    .number({ invalid_type_error: 'Ingresá un número' })
    .int('Solo números enteros')
    .min(0, 'Mínimo 0'),
  isAvailable: z.boolean(),
})

type CategoryFormValues = z.infer<typeof categorySchema>

// ── Props ──────────────────────────────────────────────────────────────────

interface CategoriesModalProps {
  isOpen: boolean
  onClose: () => void
  branch: Branch | null
}

// ── Component ──────────────────────────────────────────────────────────────

export function CategoriesModal({ isOpen, onClose, branch }: CategoriesModalProps) {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(false)
  const [view, setView] = useState<ModalView>({ type: 'list' })
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [togglingId, setTogglingId] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!branch) return
    setLoading(true)
    try {
      const data = await categoryService.list()
      setCategories(data)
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
      setCategories([])
    }
  }, [isOpen])

  const goBack = () => {
    setView({ type: 'list' })
    setDeleteError(null)
  }

  // ── Toggle availability ───────────────────────────────────────────────────

  const handleToggle = async (category: Category) => {
    setTogglingId(category.id)
    try {
      const updated = await categoryService.update(category.id, {
        isAvailable: !category.isAvailable,
      })
      setCategories((prev) => prev.map((c) => (c.id === updated.id ? updated : c)))
    } finally {
      setTogglingId(null)
    }
  }

  // ── Delete ────────────────────────────────────────────────────────────────

  const handleDelete = async () => {
    if (view.type !== 'delete') return
    setIsDeleting(true)
    setDeleteError(null)
    try {
      await categoryService.remove(view.category.id)
      setCategories((prev) => prev.filter((c) => c.id !== view.category.id))
      goBack()
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.statusCode === 409 &&
        error.code === 'CATEGORY_HAS_PRODUCTS'
      ) {
        setDeleteError(error.message)
      } else {
        setDeleteError('Ocurrió un error. Intentá de nuevo.')
      }
    } finally {
      setIsDeleting(false)
    }
  }

  // ── Modal title ───────────────────────────────────────────────────────────

  const title =
    view.type === 'form'
      ? view.category
        ? 'Editar categoría'
        : 'Nueva categoría'
      : view.type === 'delete'
        ? 'Eliminar categoría'
        : `Categorías — ${branch?.name ?? ''}`

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="lg"
      closeOnOverlayClick={!isSaving && !isDeleting}
    >
      {view.type === 'list' && (
        <ListView
          categories={categories}
          loading={loading}
          togglingId={togglingId}
          onAdd={() => setView({ type: 'form', category: null })}
          onEdit={(c) => setView({ type: 'form', category: c })}
          onToggle={handleToggle}
          onDelete={(c) => {
            setDeleteError(null)
            setView({ type: 'delete', category: c })
          }}
        />
      )}

      {view.type === 'form' && (
        <FormView
          category={view.category}
          isSaving={isSaving}
          setIsSaving={setIsSaving}
          onSaved={(saved) => {
            setCategories((prev) =>
              view.category ? prev.map((c) => (c.id === saved.id ? saved : c)) : [...prev, saved],
            )
            goBack()
          }}
          onCancel={goBack}
        />
      )}

      {view.type === 'delete' && (
        <DeleteView
          category={view.category}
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
  categories,
  loading,
  togglingId,
  onAdd,
  onEdit,
  onToggle,
  onDelete,
}: {
  categories: Category[]
  loading: boolean
  togglingId: string | null
  onAdd: () => void
  onEdit: (c: Category) => void
  onToggle: (c: Category) => void
  onDelete: (c: Category) => void
}) {
  return (
    <div className="flex flex-col gap-4">
      {/* Sub-header */}
      <div className="flex items-center justify-between">
        <span className="text-sm text-espresso-mid/50">
          {loading
            ? '…'
            : `${categories.length} ${categories.length === 1 ? 'categoría' : 'categorías'}`}
        </span>
        <button
          onClick={onAdd}
          className="flex items-center gap-1.5 h-8 px-3 text-xs rounded-lg bg-terra text-white hover:bg-terra/90 transition-colors font-medium"
        >
          <IconPlus /> Nueva categoría
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} variant="rectangular" height={52} className="w-full rounded-lg" />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-center">
          <div className="w-10 h-10 rounded-xl bg-terra/10 flex items-center justify-center mb-3">
            <IconCategoryIcon />
          </div>
          <p className="text-sm font-medium text-espresso/70 mb-0.5">Sin categorías</p>
          <p className="text-xs text-espresso-mid/45">
            Agregá la primera categoría a esta sucursal
          </p>
        </div>
      ) : (
        <div className="divide-y divide-border/60">
          {categories.map((category) => (
            <CategoryRow
              key={category.id}
              category={category}
              isToggling={togglingId === category.id}
              onEdit={onEdit}
              onToggle={onToggle}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  )
}

// ── Category row ───────────────────────────────────────────────────────────

function CategoryRow({
  category,
  isToggling,
  onEdit,
  onToggle,
  onDelete,
}: {
  category: Category
  isToggling: boolean
  onEdit: (c: Category) => void
  onToggle: (c: Category) => void
  onDelete: (c: Category) => void
}) {
  return (
    <div
      className={cn(
        'flex items-center gap-3 py-3 transition-opacity',
        !category.isAvailable && 'opacity-60',
      )}
    >
      {/* Status dot */}
      <span
        className={cn(
          'w-2 h-2 rounded-full shrink-0',
          category.isAvailable ? 'bg-terra' : 'bg-espresso-mid/30',
        )}
      />

      {/* Name */}
      <span className="flex-1 text-sm font-medium text-espresso truncate">{category.name}</span>

      {/* Position */}
      <span className="flex items-center gap-1 text-xs text-espresso-mid/50 shrink-0">
        <IconSort /> {category.position}
      </span>

      {/* Status badge */}
      <span
        className={cn(
          'text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0',
          category.isAvailable
            ? 'bg-terra/12 text-terra'
            : 'bg-espresso-mid/[0.08] text-espresso-mid/45',
        )}
      >
        {category.isAvailable ? 'Disponible' : 'No disp.'}
      </span>

      {/* Actions */}
      <div className="flex items-center gap-0.5 shrink-0">
        <RowBtn title="Editar" onClick={() => onEdit(category)} hover="terra">
          <IconEdit />
        </RowBtn>
        <RowBtn
          title={category.isAvailable ? 'Deshabilitar' : 'Habilitar'}
          onClick={() => onToggle(category)}
          disabled={isToggling}
          hover={category.isAvailable ? 'amber' : 'green'}
        >
          {category.isAvailable ? <IconPause /> : <IconPlay />}
        </RowBtn>
        <RowBtn title="Eliminar" onClick={() => onDelete(category)} hover="red">
          <IconTrash />
        </RowBtn>
      </div>
    </div>
  )
}

// ── Form view ──────────────────────────────────────────────────────────────

function FormView({
  category,
  isSaving,
  setIsSaving,
  onSaved,
  onCancel,
}: {
  category: Category | null
  isSaving: boolean
  setIsSaving: (v: boolean) => void
  onSaved: (c: Category) => void
  onCancel: () => void
}) {
  const isEdit = !!category

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: '', imageUrl: '', position: 0, isAvailable: true },
  })

  useEffect(() => {
    reset({
      name: category?.name ?? '',
      imageUrl: category?.imageUrl ?? '',
      position: category?.position ?? 0,
      isAvailable: category?.isAvailable ?? true,
    })
  }, [category, reset])

  const isAvailable = watch('isAvailable')

  const onSubmit = async (values: CategoryFormValues) => {
    setIsSaving(true)
    try {
      if (isEdit) {
        const dto: UpdateCategoryDto = {
          name: values.name,
          position: values.position,
          isAvailable: values.isAvailable,
        }
        const updated = await categoryService.update(category.id, dto)
        onSaved(updated)
      } else {
        const dto: CreateCategoryDto = {
          name: values.name,
          position: values.position,
        }
        const created = await categoryService.create(dto)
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
        placeholder="Ej. Entradas, Pizzas, Postres"
        required
        error={errors.name?.message}
        {...register('name')}
      />

      <Input
        label="URL de imagen"
        placeholder="https://..."
        error={errors.imageUrl?.message}
        {...register('imageUrl')}
      />

      <Input
        label="Posición"
        type="number"
        placeholder="0"
        error={errors.position?.message}
        {...register('position')}
      />

      {isEdit && (
        <div className="flex items-center justify-between py-1">
          <div>
            <p className="text-sm font-medium text-foreground">Disponibilidad</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {isAvailable ? 'La categoría está disponible' : 'La categoría no está disponible'}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={isAvailable}
            onClick={() => setValue('isAvailable', !isAvailable)}
            className={cn(
              'relative inline-flex h-5 w-9 shrink-0 rounded-full border-2 border-transparent',
              'transition-colors duration-200',
              isAvailable ? 'bg-terra' : 'bg-espresso-mid/20',
            )}
          >
            <span
              className={cn(
                'inline-block h-4 w-4 rounded-full bg-white shadow-sm transform transition-transform duration-200',
                isAvailable ? 'translate-x-4' : 'translate-x-0',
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
          {isEdit ? 'Guardar cambios' : 'Crear categoría'}
        </button>
      </div>
    </form>
  )
}

// ── Delete view ────────────────────────────────────────────────────────────

function DeleteView({
  category,
  isDeleting,
  error,
  onConfirm,
  onCancel,
}: {
  category: Category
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
        <span className="font-semibold text-foreground">{category.name}</span>? Esta acción no se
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

function IconCategoryIcon() {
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
      <path d="M4 6h16M4 12h10M4 18h6" />
    </svg>
  )
}

function IconSort() {
  return (
    <svg
      width="11"
      height="11"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="8" y1="6" x2="21" y2="6" />
      <line x1="8" y1="12" x2="21" y2="12" />
      <line x1="8" y1="18" x2="21" y2="18" />
      <line x1="3" y1="6" x2="3.01" y2="6" />
      <line x1="3" y1="12" x2="3.01" y2="12" />
      <line x1="3" y1="18" x2="3.01" y2="18" />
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
