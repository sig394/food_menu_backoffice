'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAuthStore } from '@/store'
import { categoryService } from '@/features/categories/category.service'
import { ApiError } from '@/lib/api/errors'
import { Input } from '@/components/ui/input/Input'
import { Skeleton } from '@/components/ui/skeleton/Skeleton'
import { cn } from '@/lib/utils'
import type { Category, CreateCategoryDto, UpdateCategoryDto } from '@/features/categories/types'

// ── Types ──────────────────────────────────────────────────────────────────

type ModalState =
  | { type: 'closed' }
  | { type: 'form'; category: Category | null }
  | { type: 'delete'; category: Category }

// ── Form schema ────────────────────────────────────────────────────────────

const categorySchema = z.object({
  name: z.string().min(1, 'El nombre es requerido').max(100, 'Máximo 100 caracteres'),
  image: z
    .any()
    .refine((f) => !f || ['image/jpeg', 'image/png'].includes(f?.type), 'Solo JPG o PNG')
    .refine((f) => !f || f?.size <= 5 * 1024 * 1024, 'Máximo 5 MB')
    .optional(),
  position: z.coerce
    .number({ invalid_type_error: 'Ingresá un número' })
    .int('Solo números enteros')
    .min(0, 'Mínimo 0'),
  isAvailable: z.boolean(),
})

type CategoryFormValues = z.infer<typeof categorySchema>

// ── Page ───────────────────────────────────────────────────────────────────

export default function CategoriesPage() {
  const accessToken = useAuthStore((s) => s.accessToken)

  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [modal, setModal] = useState<ModalState>({ type: 'closed' })
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [togglingId, setTogglingId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setLoadError(null)
    try {
      const data = await categoryService.list()
      setCategories(data)
    } catch (err) {
      const apiErr = err instanceof ApiError ? err : null
      if (apiErr?.statusCode === 401) {
        setLoadError('Tu sesión expiró. Vas a ser redirigido al login…')
      } else {
        setLoadError(
          'No se pudieron cargar las categorías. Verificá tu conexión e intentá de nuevo.',
        )
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (accessToken) load()
  }, [accessToken, load])

  const closeModal = () => {
    setModal({ type: 'closed' })
    setDeleteError(null)
  }

  // ── Toggle ────────────────────────────────────────────────────────────────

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
    if (modal.type !== 'delete') return
    setIsDeleting(true)
    setDeleteError(null)
    try {
      await categoryService.remove(modal.category.id)
      setCategories((prev) => prev.filter((c) => c.id !== modal.category.id))
      closeModal()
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

  return (
    <div>
      {/* Page header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="font-display text-[28px] font-semibold text-espresso leading-tight">
            Categorías
          </h1>
          <p className="text-sm text-espresso-mid/55 mt-1">Organizá las categorías del menú</p>
        </div>
        <button
          onClick={() => setModal({ type: 'form', category: null })}
          className="flex items-center gap-2 h-9 px-4 text-sm rounded-lg bg-terra text-white hover:bg-terra/90 transition-colors font-medium shrink-0"
        >
          <IconPlus />
          Nueva categoría
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="bg-card-bg border border-border rounded-xl overflow-hidden p-4 space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} variant="rectangular" height={52} className="w-full rounded-lg" />
          ))}
        </div>
      ) : loadError ? (
        <div className="rounded-xl border border-destructive/20 bg-destructive/[0.06] px-5 py-4 flex items-center justify-between">
          <p className="text-sm text-destructive">{loadError}</p>
          <button
            onClick={load}
            className="text-sm font-medium text-destructive hover:opacity-70 transition-opacity shrink-0 ml-4"
          >
            Reintentar
          </button>
        </div>
      ) : (
        <div className="bg-card-bg border border-border rounded-xl overflow-hidden">
          <ListView
            categories={categories}
            togglingId={togglingId}
            onEdit={(c) => setModal({ type: 'form', category: c })}
            onToggle={handleToggle}
            onDelete={(c) => {
              setDeleteError(null)
              setModal({ type: 'delete', category: c })
            }}
          />
        </div>
      )}

      {/* Form modal */}
      {modal.type === 'form' && (
        <Modal title={modal.category ? 'Editar categoría' : 'Nueva categoría'} onClose={closeModal}>
          <FormView
            category={modal.category}
            isSaving={isSaving}
            setIsSaving={setIsSaving}
            onSaved={(saved) => {
              setCategories((prev) =>
                modal.category
                  ? prev.map((c) => (c.id === saved.id ? saved : c))
                  : [...prev, saved],
              )
              closeModal()
            }}
            onCancel={closeModal}
          />
        </Modal>
      )}

      {/* Delete modal */}
      {modal.type === 'delete' && (
        <Modal title="Eliminar categoría" onClose={closeModal}>
          <DeleteView
            category={modal.category}
            isDeleting={isDeleting}
            error={deleteError}
            onConfirm={handleDelete}
            onCancel={closeModal}
          />
        </Modal>
      )}
    </div>
  )
}

// ── Modal ──────────────────────────────────────────────────────────────────

function Modal({
  title,
  onClose,
  children,
}: {
  title: string
  onClose: () => void
  children: React.ReactNode
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" />
      <div
        className="relative bg-card-bg border border-border rounded-2xl shadow-xl w-full max-w-md z-10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-border">
          <h2 className="text-[15px] font-semibold text-espresso">{title}</h2>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-espresso-mid/40 hover:text-espresso hover:bg-espresso/[0.06] transition-colors"
          >
            <IconX />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  )
}

// ── List view ──────────────────────────────────────────────────────────────

function ListView({
  categories,
  togglingId,
  onEdit,
  onToggle,
  onDelete,
}: {
  categories: Category[]
  togglingId: string | null
  onEdit: (c: Category) => void
  onToggle: (c: Category) => void
  onDelete: (c: Category) => void
}) {
  if (categories.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-10 h-10 rounded-xl bg-terra/10 flex items-center justify-center mb-3">
          <IconCategoryIcon />
        </div>
        <p className="text-sm font-medium text-espresso/70 mb-0.5">Sin categorías</p>
        <p className="text-xs text-espresso-mid/45">
          Usá el botón de arriba para agregar la primera
        </p>
      </div>
    )
  }

  return (
    <div>
      <div className="grid grid-cols-[1fr_80px_110px_100px] gap-4 px-5 py-2.5 border-b border-border bg-espresso/[0.02]">
        <span className="text-[11px] font-semibold tracking-wide uppercase text-espresso-mid/40">
          Nombre
        </span>
        <span className="text-[11px] font-semibold tracking-wide uppercase text-espresso-mid/40 text-center">
          Pos.
        </span>
        <span className="text-[11px] font-semibold tracking-wide uppercase text-espresso-mid/40 text-center">
          Estado
        </span>
        <span className="text-[11px] font-semibold tracking-wide uppercase text-espresso-mid/40 text-right">
          Acciones
        </span>
      </div>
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
        'grid grid-cols-[1fr_80px_110px_100px] gap-4 px-5 py-3.5 items-center transition-opacity',
        !category.isAvailable && 'opacity-60',
      )}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        {category.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={`${process.env.NEXT_PUBLIC_API_URL}${category.imageUrl}`}
            alt={category.name}
            className="shrink-0 w-7 h-7 rounded object-cover"
          />
        ) : (
          <div className="shrink-0 w-7 h-7 rounded bg-espresso/[0.06] flex items-center justify-center">
            <IconCategoryIcon size={14} />
          </div>
        )}
        <span className="text-sm font-medium text-espresso truncate">{category.name}</span>
      </div>

      <span className="text-sm text-espresso-mid/50 text-center">{category.position}</span>

      <div className="flex justify-center">
        <span
          className={cn(
            'text-[10px] font-semibold px-2 py-0.5 rounded-full',
            category.isAvailable
              ? 'bg-terra/12 text-terra'
              : 'bg-espresso-mid/[0.08] text-espresso-mid/45',
          )}
        >
          {category.isAvailable ? 'Disponible' : 'No disp.'}
        </span>
      </div>

      <div className="flex items-center gap-0.5 justify-end">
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
  const fileInputRef = useRef<HTMLInputElement>(null)
  const blobUrlRef = useRef<string | null>(null)
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? ''
  const toFullUrl = (path: string | null | undefined) => (path ? `${apiUrl}${path}` : null)

  const [previewSrc, setPreviewSrc] = useState<string | null>(toFullUrl(category?.imageUrl))

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: '', position: 0, isAvailable: true },
  })

  useEffect(() => {
    reset({
      name: category?.name ?? '',
      position: category?.position ?? 0,
      isAvailable: category?.isAvailable ?? true,
    })
    setPreviewSrc(toFullUrl(category?.imageUrl))
  }, [category, reset])

  useEffect(() => {
    return () => {
      if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current)
    }
  }, [])

  const isAvailable = watch('isAvailable')

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current)
    const url = URL.createObjectURL(file)
    blobUrlRef.current = url
    setPreviewSrc(url)
    setValue('image', file, { shouldValidate: true })
  }

  const clearImage = () => {
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current)
      blobUrlRef.current = null
    }
    setPreviewSrc(null)
    setValue('image', undefined)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const onSubmit = async (values: CategoryFormValues) => {
    setIsSaving(true)
    try {
      const image = values.image instanceof File ? values.image : undefined
      if (isEdit) {
        const dto: UpdateCategoryDto = {
          name: values.name,
          image,
          position: values.position,
          isAvailable: values.isAvailable,
        }
        const updated = await categoryService.update(category.id, dto)
        onSaved(updated)
      } else {
        const dto: CreateCategoryDto = { name: values.name, image, position: values.position }
        const created = await categoryService.create(dto)
        onSaved(created)
      }
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <Input
        label="Nombre"
        placeholder="Ej. Entradas, Pizzas, Postres"
        required
        error={errors.name?.message}
        {...register('name')}
      />

      {/* Image upload */}
      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-foreground">Imagen</label>

        <div
          className={cn(
            'relative rounded-xl overflow-hidden',
            !previewSrc &&
              'border-2 border-dashed border-border hover:border-terra/50 hover:bg-terra/[0.01] cursor-pointer transition-colors',
          )}
          onClick={() => !previewSrc && fileInputRef.current?.click()}
        >
          {previewSrc ? (
            <div className="relative group">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={previewSrc} alt="Preview" className="w-full h-44 object-cover" />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
              <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    fileInputRef.current?.click()
                  }}
                  className="p-1.5 rounded-lg bg-black/55 text-white hover:bg-black/75 transition-colors"
                  title="Cambiar imagen"
                >
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    clearImage()
                  }}
                  className="p-1.5 rounded-lg bg-black/55 text-white hover:bg-black/75 transition-colors"
                  title="Quitar imagen"
                >
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  >
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
            </div>
          ) : (
            <div className="py-8 flex flex-col items-center gap-2 text-espresso-mid/40">
              <IconUpload />
              <div className="text-center">
                <p className="text-xs font-medium text-espresso-mid/60">Hacé clic para subir</p>
                <p className="text-[11px] text-espresso-mid/35 mt-0.5">JPG o PNG · máx. 5 MB</p>
              </div>
            </div>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png"
          className="hidden"
          onChange={handleFileChange}
        />
        {errors.image && <p className="text-xs text-destructive">{String(errors.image.message)}</p>}
      </div>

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
              'relative inline-flex h-5 w-9 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200',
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

      <div className="flex gap-2 pt-1">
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

      <div className="flex gap-2">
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
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
    >
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  )
}

function IconX() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  )
}

function IconUpload() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  )
}

function IconCategoryIcon({ size = 22 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="text-espresso-mid/30"
    >
      <path d="M4 6h16M4 12h10M4 18h6" />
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
