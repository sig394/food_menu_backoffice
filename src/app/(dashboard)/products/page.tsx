'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAuthStore } from '@/store'
import { productService } from '@/features/products/product.service'
import { categoryService } from '@/features/categories/category.service'
import { promotionService } from '@/features/promotions/promotion.service'
import { ApiError } from '@/lib/api/errors'
import { Input } from '@/components/ui/input/Input'
import { Skeleton } from '@/components/ui/skeleton/Skeleton'
import { cn } from '@/lib/utils'
import type {
  Product,
  ProductMeta,
  CreateProductDto,
  UpdateProductDto,
} from '@/features/products/types'
import type { Category } from '@/features/categories/types'
import type { PromotionType } from '@/features/promotions/types'

// ── Types ──────────────────────────────────────────────────────────────────

type ModalState =
  | { type: 'closed' }
  | { type: 'form'; product: Product | null }
  | { type: 'delete'; product: Product }

// ── Schema ─────────────────────────────────────────────────────────────────

const productSchema = z.object({
  name: z.string().min(1, 'El nombre es requerido').max(200, 'Máximo 200 caracteres'),
  categoryId: z.string().min(1, 'Seleccioná una categoría'),
  price: z.coerce.number({ invalid_type_error: 'Ingresá un número' }).min(0, 'Mínimo 0'),
  description: z.string().max(500, 'Máximo 500 caracteres').optional().or(z.literal('')),
  image: z
    .any()
    .refine((f) => !f || ['image/jpeg', 'image/png'].includes(f?.type), 'Solo JPG o PNG')
    .refine((f) => !f || f?.size <= 5 * 1024 * 1024, 'Máximo 5 MB')
    .optional(),
  isAvailable: z.boolean(),
})

type ProductFormValues = z.infer<typeof productSchema>

// ── Page ───────────────────────────────────────────────────────────────────

export default function ProductsPage() {
  const accessToken = useAuthStore((s) => s.accessToken)

  const [products, setProducts] = useState<Product[]>([])
  const [meta, setMeta] = useState<ProductMeta>({ page: 1, limit: 20, total: 0, totalPages: 0 })
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [modal, setModal] = useState<ModalState>({ type: 'closed' })
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [togglingId, setTogglingId] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [categoryFilter, setCategoryFilter] = useState('')

  const load = useCallback(async (p: number, catId: string) => {
    setLoading(true)
    setLoadError(null)
    try {
      const result = await productService.list({
        page: p,
        limit: 20,
        categoryId: catId || undefined,
      })
      setProducts(result.products)
      setMeta(result.meta)
    } catch (err) {
      const apiErr = err instanceof ApiError ? err : null
      setLoadError(
        apiErr?.statusCode === 401
          ? 'Tu sesión expiró. Vas a ser redirigido al login…'
          : 'No se pudieron cargar los productos. Verificá tu conexión e intentá de nuevo.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (accessToken) {
      categoryService
        .list()
        .then(setCategories)
        .catch(() => {})
    }
  }, [accessToken])

  useEffect(() => {
    if (accessToken) load(page, categoryFilter)
  }, [accessToken, page, categoryFilter, load])

  const closeModal = () => {
    setModal({ type: 'closed' })
    setDeleteError(null)
  }

  const handleCategoryFilter = (catId: string) => {
    setCategoryFilter(catId)
    setPage(1)
  }

  // ── Toggle ──────────────────────────────────────────────────────────────

  const handleToggle = async (product: Product) => {
    setTogglingId(product.id)
    try {
      const updated = await productService.update(product.id, { isAvailable: !product.isAvailable })
      setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
    } finally {
      setTogglingId(null)
    }
  }

  // ── Delete ──────────────────────────────────────────────────────────────

  const handleDelete = async () => {
    if (modal.type !== 'delete') return
    setIsDeleting(true)
    setDeleteError(null)
    try {
      await productService.remove(modal.product.id)
      setProducts((prev) => prev.filter((p) => p.id !== modal.product.id))
      setMeta((prev) => ({ ...prev, total: prev.total - 1 }))
      closeModal()
    } catch {
      setDeleteError('Ocurrió un error. Intentá de nuevo.')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="font-display text-[28px] font-semibold text-espresso leading-tight">
            Comidas
          </h1>
          <p className="text-sm text-espresso-mid/55 mt-1">Administrá los productos del menú</p>
        </div>
        <button
          onClick={() => setModal({ type: 'form', product: null })}
          className="flex items-center gap-2 h-9 px-4 text-sm rounded-lg bg-terra text-white hover:bg-terra/90 transition-colors font-medium shrink-0"
        >
          <IconPlus />
          Nuevo producto
        </button>
      </div>

      {/* Filter bar */}
      <div className="flex items-center gap-3 mb-4">
        <select
          value={categoryFilter}
          onChange={(e) => handleCategoryFilter(e.target.value)}
          className="h-9 px-3 text-sm border border-border rounded-lg bg-card-bg text-espresso-mid/70 focus:outline-none focus:ring-2 focus:ring-terra/30 focus:border-terra/50"
        >
          <option value="">Todas las categorías</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Content */}
      {loading ? (
        <div className="bg-card-bg border border-border rounded-xl overflow-hidden p-4 space-y-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} variant="rectangular" height={56} className="w-full rounded-lg" />
          ))}
        </div>
      ) : loadError ? (
        <div className="rounded-xl border border-destructive/20 bg-destructive/[0.06] px-5 py-4 flex items-center justify-between">
          <p className="text-sm text-destructive">{loadError}</p>
          <button
            onClick={() => load(page, categoryFilter)}
            className="text-sm font-medium text-destructive hover:opacity-70 transition-opacity shrink-0 ml-4"
          >
            Reintentar
          </button>
        </div>
      ) : (
        <div className="bg-card-bg border border-border rounded-xl overflow-hidden">
          <ListView
            products={products}
            categories={categories}
            meta={meta}
            togglingId={togglingId}
            onEdit={(p) => setModal({ type: 'form', product: p })}
            onToggle={handleToggle}
            onDelete={(p) => {
              setDeleteError(null)
              setModal({ type: 'delete', product: p })
            }}
            onPage={setPage}
          />
        </div>
      )}

      {/* Form modal */}
      {modal.type === 'form' && (
        <Modal
          title={modal.product ? 'Editar producto' : 'Nuevo producto'}
          onClose={closeModal}
          wide
        >
          <FormView
            product={modal.product}
            categories={categories}
            isSaving={isSaving}
            setIsSaving={setIsSaving}
            onSaved={(saved) => {
              setProducts((prev) =>
                modal.product ? prev.map((p) => (p.id === saved.id ? saved : p)) : [saved, ...prev],
              )
              closeModal()
            }}
            onCancel={closeModal}
          />
        </Modal>
      )}

      {/* Delete modal */}
      {modal.type === 'delete' && (
        <Modal title="Eliminar producto" onClose={closeModal}>
          <DeleteView
            product={modal.product}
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
  wide = false,
}: {
  title: string
  onClose: () => void
  children: React.ReactNode
  wide?: boolean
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
        className={cn(
          'relative bg-card-bg border border-border rounded-2xl shadow-xl w-full z-10 max-h-[90vh] flex flex-col',
          wide ? 'max-w-lg' : 'max-w-md',
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-border shrink-0">
          <h2 className="text-[15px] font-semibold text-espresso">{title}</h2>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-espresso-mid/40 hover:text-espresso hover:bg-espresso/[0.06] transition-colors"
          >
            <IconX />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  )
}

// ── List view ──────────────────────────────────────────────────────────────

function ListView({
  products,
  categories,
  meta,
  togglingId,
  onEdit,
  onToggle,
  onDelete,
  onPage,
}: {
  products: Product[]
  categories: Category[]
  meta: ProductMeta
  togglingId: string | null
  onEdit: (p: Product) => void
  onToggle: (p: Product) => void
  onDelete: (p: Product) => void
  onPage: (p: number) => void
}) {
  const categoryMap = Object.fromEntries(categories.map((c) => [c.id, c.name]))

  if (!products?.length) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-10 h-10 rounded-xl bg-terra/10 flex items-center justify-center mb-3">
          <IconProductsLg />
        </div>
        <p className="text-sm font-medium text-espresso/70 mb-0.5">Sin productos</p>
        <p className="text-xs text-espresso-mid/45">
          Usá el botón de arriba para agregar el primero
        </p>
      </div>
    )
  }

  return (
    <div>
      {/* Header */}
      <div className="grid grid-cols-[44px_1fr_90px_110px_100px] gap-4 px-5 py-2.5 border-b border-border bg-espresso/[0.02]">
        <span />
        <span className="text-[11px] font-semibold tracking-wide uppercase text-espresso-mid/40">
          Producto
        </span>
        <span className="text-[11px] font-semibold tracking-wide uppercase text-espresso-mid/40">
          Precio
        </span>
        <span className="text-[11px] font-semibold tracking-wide uppercase text-espresso-mid/40 text-center">
          Estado
        </span>
        <span className="text-[11px] font-semibold tracking-wide uppercase text-espresso-mid/40 text-right">
          Acciones
        </span>
      </div>

      {/* Rows */}
      <div className="divide-y divide-border/60">
        {products.map((product) => (
          <ProductRow
            key={product.id}
            product={product}
            categoryName={categoryMap[product.categoryId]}
            isToggling={togglingId === product.id}
            onEdit={onEdit}
            onToggle={onToggle}
            onDelete={onDelete}
          />
        ))}
      </div>

      {/* Pagination */}
      {meta.totalPages > 1 && (
        <div className="flex items-center justify-between px-5 py-3 border-t border-border">
          <p className="text-xs text-espresso-mid/45">
            {meta.total} productos · página {meta.page} de {meta.totalPages}
          </p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => onPage(meta.page - 1)}
              disabled={meta.page <= 1}
              className="h-7 px-2.5 text-xs rounded-md border border-border text-espresso-mid/50 hover:bg-espresso/[0.06] disabled:opacity-30 disabled:pointer-events-none transition-colors"
            >
              ← Anterior
            </button>
            <button
              onClick={() => onPage(meta.page + 1)}
              disabled={meta.page >= meta.totalPages}
              className="h-7 px-2.5 text-xs rounded-md border border-border text-espresso-mid/50 hover:bg-espresso/[0.06] disabled:opacity-30 disabled:pointer-events-none transition-colors"
            >
              Siguiente →
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// ── Product row ────────────────────────────────────────────────────────────

function ProductRow({
  product,
  categoryName,
  isToggling,
  onEdit,
  onToggle,
  onDelete,
}: {
  product: Product
  categoryName: string | undefined
  isToggling: boolean
  onEdit: (p: Product) => void
  onToggle: (p: Product) => void
  onDelete: (p: Product) => void
}) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? ''

  return (
    <div
      className={cn(
        'grid grid-cols-[44px_1fr_90px_110px_100px] gap-4 px-5 py-3 items-center transition-opacity',
        !product.isAvailable && 'opacity-60',
      )}
    >
      {/* Thumbnail */}
      {product.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={`${apiUrl}${product.imageUrl}`}
          alt={product.name}
          className="w-10 h-10 rounded-md object-cover shrink-0"
        />
      ) : (
        <div className="w-10 h-10 rounded-md bg-espresso/[0.06] flex items-center justify-center shrink-0">
          <IconProductsLg />
        </div>
      )}

      {/* Name + meta */}
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <p className="text-sm font-medium text-espresso truncate">{product.name}</p>
          {product.promotion && (
            <span
              title={product.promotion.label ?? 'Promoción activa'}
              className="shrink-0 text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-700"
            >
              🔥 Promo
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
          {categoryName && (
            <span className="text-[11px] text-espresso-mid/40 truncate">{categoryName}</span>
          )}
          {(() => {
            const tags = Array.isArray(product.tags) ? product.tags : []
            if (!tags.length) return null
            return (
              <>
                <span className="text-espresso-mid/25 text-[10px]">·</span>
                {tags.slice(0, 2).map((tag) => (
                  <span
                    key={tag}
                    className="text-[10px] px-1.5 py-0.5 rounded-full bg-espresso/[0.05] text-espresso-mid/45"
                  >
                    {tag}
                  </span>
                ))}
                {tags.length > 2 && (
                  <span className="text-[10px] text-espresso-mid/35">+{tags.length - 2}</span>
                )}
              </>
            )
          })()}
        </div>
      </div>

      {/* Price */}
      <span className="text-sm font-medium text-espresso">€{product.price.toFixed(2)}</span>

      {/* Status */}
      <div className="flex justify-center">
        <span
          className={cn(
            'text-[10px] font-semibold px-2 py-0.5 rounded-full',
            product.isAvailable
              ? 'bg-terra/12 text-terra'
              : 'bg-espresso-mid/[0.08] text-espresso-mid/45',
          )}
        >
          {product.isAvailable ? 'Disponible' : 'No disp.'}
        </span>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-0.5 justify-end">
        <RowBtn title="Editar" onClick={() => onEdit(product)} hover="terra">
          <IconEdit />
        </RowBtn>
        <RowBtn
          title={product.isAvailable ? 'Deshabilitar' : 'Habilitar'}
          onClick={() => onToggle(product)}
          disabled={isToggling}
          hover={product.isAvailable ? 'amber' : 'green'}
        >
          {product.isAvailable ? <IconPause /> : <IconPlay />}
        </RowBtn>
        <RowBtn title="Eliminar" onClick={() => onDelete(product)} hover="red">
          <IconTrash />
        </RowBtn>
      </div>
    </div>
  )
}

// ── Date helpers ───────────────────────────────────────────────────────────

/** ISO datetime (from the API) → `YYYY-MM-DD` for an `<input type="date">`. */
function toDateInputValue(iso: string | null | undefined): string {
  if (!iso) return ''
  return iso.slice(0, 10)
}

// ── Form view ──────────────────────────────────────────────────────────────

function FormView({
  product,
  categories,
  isSaving,
  setIsSaving,
  onSaved,
  onCancel,
}: {
  product: Product | null
  categories: Category[]
  isSaving: boolean
  setIsSaving: (v: boolean) => void
  onSaved: (p: Product) => void
  onCancel: () => void
}) {
  const isEdit = !!product
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? ''
  const fileInputRef = useRef<HTMLInputElement>(null)
  const blobUrlRef = useRef<string | null>(null)

  const [previewSrc, setPreviewSrc] = useState<string | null>(
    product?.imageUrl ? `${apiUrl}${product.imageUrl}` : null,
  )
  const [tags, setTags] = useState<string[]>(Array.isArray(product?.tags) ? product.tags : [])
  const [tagInput, setTagInput] = useState('')

  // ── Promotion state ────────────────────────────────────────────────────
  const [hasPromotion, setHasPromotion] = useState(!!product?.promotion)
  const [promoType, setPromoType] = useState<PromotionType>(
    product?.promotion?.type ?? 'PERCENTAGE',
  )
  const [promoValue, setPromoValue] = useState<string>(
    product?.promotion ? String(product.promotion.value) : '',
  )
  const [promoLabel, setPromoLabel] = useState(product?.promotion?.label ?? '')
  const [promoStartsAt, setPromoStartsAt] = useState(toDateInputValue(product?.promotion?.startsAt))
  const [promoEndsAt, setPromoEndsAt] = useState(toDateInputValue(product?.promotion?.endsAt))
  const [promoIsActive, setPromoIsActive] = useState(product?.promotion?.isActive ?? true)
  const [promoError, setPromoError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: { name: '', categoryId: '', price: 0, description: '', isAvailable: true },
  })

  useEffect(() => {
    reset({
      name: product?.name ?? '',
      categoryId: product?.categoryId ?? '',
      price: product?.price ?? 0,
      description: product?.description ?? '',
      isAvailable: product?.isAvailable ?? true,
    })
    setTags(Array.isArray(product?.tags) ? product.tags : [])
    setPreviewSrc(product?.imageUrl ? `${apiUrl}${product.imageUrl}` : null)

    setHasPromotion(!!product?.promotion)
    setPromoType(product?.promotion?.type ?? 'PERCENTAGE')
    setPromoValue(product?.promotion ? String(product.promotion.value) : '')
    setPromoLabel(product?.promotion?.label ?? '')
    setPromoStartsAt(toDateInputValue(product?.promotion?.startsAt))
    setPromoEndsAt(toDateInputValue(product?.promotion?.endsAt))
    setPromoIsActive(product?.promotion?.isActive ?? true)
    setPromoError(null)
  }, [product, reset, apiUrl])

  useEffect(() => {
    return () => {
      if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current)
    }
  }, [])

  const isAvailable = watch('isAvailable')

  // ── Image handlers ────────────────────────────────────────────────────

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

  // ── Tag handlers ──────────────────────────────────────────────────────

  const addTag = () => {
    const tag = tagInput.trim().toLowerCase()
    if (tag && !tags.includes(tag)) setTags((prev) => [...prev, tag])
    setTagInput('')
  }

  const removeTag = (tag: string) => setTags((prev) => prev.filter((t) => t !== tag))

  // ── Submit ────────────────────────────────────────────────────────────

  const onSubmit = async (values: ProductFormValues) => {
    setPromoError(null)

    if (hasPromotion) {
      const numericValue = Number(promoValue)
      if (!promoValue || Number.isNaN(numericValue) || numericValue <= 0) {
        setPromoError('Ingresá un valor de descuento válido')
        return
      }
      if (promoType === 'PERCENTAGE' && numericValue > 100) {
        setPromoError('Un descuento porcentual no puede superar 100')
        return
      }
      if (promoType === 'FIXED_AMOUNT' && numericValue > values.price) {
        setPromoError('El descuento fijo no puede superar el precio del producto')
        return
      }
      if (promoStartsAt && promoEndsAt && promoStartsAt >= promoEndsAt) {
        setPromoError('La fecha de inicio debe ser anterior a la de fin')
        return
      }
    }

    setIsSaving(true)
    try {
      const image = values.image instanceof File ? values.image : undefined
      const saved = isEdit
        ? await productService.update(product.id, {
            name: values.name,
            categoryId: values.categoryId,
            price: values.price,
            description: values.description || undefined,
            image,
            isAvailable: values.isAvailable,
            tags,
          } satisfies UpdateProductDto)
        : await productService.create({
            name: values.name,
            categoryId: values.categoryId,
            price: values.price,
            description: values.description || undefined,
            image,
            isAvailable: values.isAvailable,
            tags,
          } satisfies CreateProductDto)

      // Promotion lives on a separate endpoint (1 promo per product) — synced
      // as a follow-up call so the product save can't be blocked by promo validation.
      if (hasPromotion) {
        saved.promotion = await promotionService.upsert(saved.id, {
          type: promoType,
          value: Number(promoValue),
          label: promoLabel || undefined,
          startsAt: promoStartsAt ? new Date(promoStartsAt).toISOString() : undefined,
          endsAt: promoEndsAt ? new Date(promoEndsAt).toISOString() : undefined,
          isActive: promoIsActive,
        })
      } else if (product?.promotion) {
        await promotionService.remove(saved.id)
        saved.promotion = null
      }

      onSaved(saved)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      {/* Name */}
      <Input
        label="Nombre"
        placeholder="Ej. Hamburguesa Clásica"
        required
        error={errors.name?.message}
        {...register('name')}
      />

      {/* Category + Price */}
      <div className="grid grid-cols-[1fr_130px] gap-3">
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-foreground">
            Categoría <span className="text-destructive">*</span>
          </label>
          <select
            className={cn(
              'w-full h-9 rounded-md border px-3 text-sm bg-background text-foreground',
              'focus:outline-none focus:ring-2 focus:ring-terra/30 focus:border-terra/50 transition-colors',
              errors.categoryId ? 'border-destructive' : 'border-border',
            )}
            {...register('categoryId')}
          >
            <option value="">Seleccioná...</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {errors.categoryId && (
            <p className="text-xs text-destructive">{errors.categoryId.message}</p>
          )}
        </div>

        <Input
          label="Precio"
          type="number"
          placeholder="0.00"
          required
          error={errors.price?.message}
          {...register('price')}
        />
      </div>

      {/* Description */}
      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-foreground">Descripción</label>
        <textarea
          rows={2}
          placeholder="Breve descripción del producto"
          className={cn(
            'w-full rounded-md border px-3 py-2 text-sm bg-background text-foreground resize-none',
            'focus:outline-none focus:ring-2 focus:ring-terra/30 focus:border-terra/50 transition-colors',
            'placeholder:text-muted-foreground',
            errors.description ? 'border-destructive' : 'border-border',
          )}
          {...register('description')}
        />
        {errors.description && (
          <p className="text-xs text-destructive">{errors.description.message}</p>
        )}
      </div>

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
              <img src={previewSrc} alt="Preview" className="w-full h-40 object-cover" />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
              <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    fileInputRef.current?.click()
                  }}
                  className="p-1.5 rounded-lg bg-black/55 text-white hover:bg-black/75 transition-colors"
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
            <div className="py-7 flex flex-col items-center gap-2 text-espresso-mid/40">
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

      {/* Tags */}
      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-foreground">Tags</label>
        <div
          className={cn(
            'flex flex-wrap gap-1.5 min-h-[36px] rounded-md border border-border px-3 py-2',
            'bg-background focus-within:ring-2 focus-within:ring-terra/30 focus-within:border-terra/50 transition-colors',
          )}
        >
          {tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 text-xs bg-espresso/[0.07] text-espresso-mid/70 px-2 py-0.5 rounded-full"
            >
              {tag}
              <button
                type="button"
                onClick={() => removeTag(tag)}
                className="hover:text-destructive leading-none"
              >
                ×
              </button>
            </span>
          ))}
          <input
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                addTag()
              }
              if (e.key === 'Backspace' && !tagInput && tags.length)
                removeTag(tags[tags.length - 1])
            }}
            placeholder={tags.length === 0 ? 'Escribí y presioná Enter...' : ''}
            className="flex-1 min-w-[140px] text-sm outline-none bg-transparent placeholder:text-muted-foreground"
          />
        </div>
        <p className="text-[11px] text-espresso-mid/35">Ej: vegetariano, sin gluten, picante</p>
      </div>

      {/* Availability */}
      <div className="flex items-center justify-between py-1">
        <div>
          <p className="text-sm font-medium text-foreground">Disponibilidad</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {isAvailable ? 'El producto está disponible' : 'El producto no está disponible'}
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

      {/* Promotion */}
      <div className="rounded-xl border border-border p-3.5 space-y-3.5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-foreground">Promoción</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {hasPromotion
                ? 'Este producto tiene un descuento activo'
                : 'Sin descuento configurado'}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={hasPromotion}
            onClick={() => setHasPromotion((v) => !v)}
            className={cn(
              'relative inline-flex h-5 w-9 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200',
              hasPromotion ? 'bg-terra' : 'bg-espresso-mid/20',
            )}
          >
            <span
              className={cn(
                'inline-block h-4 w-4 rounded-full bg-white shadow-sm transform transition-transform duration-200',
                hasPromotion ? 'translate-x-4' : 'translate-x-0',
              )}
            />
          </button>
        </div>

        {hasPromotion && (
          <div className="space-y-3">
            <div className="grid grid-cols-[130px_1fr] gap-3">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-foreground">Tipo</label>
                <select
                  value={promoType}
                  onChange={(e) => setPromoType(e.target.value as PromotionType)}
                  className="w-full h-9 rounded-md border border-border px-3 text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-terra/30 focus:border-terra/50 transition-colors"
                >
                  <option value="PERCENTAGE">Porcentaje</option>
                  <option value="FIXED_AMOUNT">Monto fijo</option>
                </select>
              </div>
              <Input
                label={promoType === 'PERCENTAGE' ? 'Descuento (%)' : 'Descuento (€)'}
                type="number"
                placeholder={promoType === 'PERCENTAGE' ? '20' : '2.00'}
                value={promoValue}
                onChange={(e) => setPromoValue(e.target.value)}
              />
            </div>

            <Input
              label="Etiqueta (opcional)"
              placeholder="🔥 Oferta"
              value={promoLabel}
              onChange={(e) => setPromoLabel(e.target.value)}
            />

            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Desde (opcional)"
                type="date"
                value={promoStartsAt}
                onChange={(e) => setPromoStartsAt(e.target.value)}
              />
              <Input
                label="Hasta (opcional)"
                type="date"
                value={promoEndsAt}
                onChange={(e) => setPromoEndsAt(e.target.value)}
              />
            </div>

            <div className="flex items-center justify-between py-0.5">
              <p className="text-sm text-foreground">Mostrar en el menú ahora</p>
              <button
                type="button"
                role="switch"
                aria-checked={promoIsActive}
                onClick={() => setPromoIsActive((v) => !v)}
                className={cn(
                  'relative inline-flex h-5 w-9 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200',
                  promoIsActive ? 'bg-terra' : 'bg-espresso-mid/20',
                )}
              >
                <span
                  className={cn(
                    'inline-block h-4 w-4 rounded-full bg-white shadow-sm transform transition-transform duration-200',
                    promoIsActive ? 'translate-x-4' : 'translate-x-0',
                  )}
                />
              </button>
            </div>

            {promoError && <p className="text-xs text-destructive">{promoError}</p>}
          </div>
        )}
      </div>

      {/* Actions */}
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
          {isEdit ? 'Guardar cambios' : 'Crear producto'}
        </button>
      </div>
    </form>
  )
}

// ── Delete view ────────────────────────────────────────────────────────────

function DeleteView({
  product,
  isDeleting,
  error,
  onConfirm,
  onCancel,
}: {
  product: Product
  isDeleting: boolean
  error: string | null
  onConfirm: () => void
  onCancel: () => void
}) {
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">
        ¿Estás seguro que querés eliminar{' '}
        <span className="font-semibold text-foreground">{product.name}</span>? Esta acción eliminará
        el producto y su imagen del servidor.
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

function IconProductsLg() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="text-espresso-mid/30"
    >
      <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
      <path d="M7 2v20" />
      <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7" />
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
