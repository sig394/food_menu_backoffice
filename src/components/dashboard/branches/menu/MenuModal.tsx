'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Modal } from '@/components/ui/modal/Modal'
import { Skeleton } from '@/components/ui/skeleton/Skeleton'
import { menuService } from '@/features/menu/menu.service'
import { categoryService } from '@/features/categories/category.service'
import { productService } from '@/features/products/product.service'
import { cn } from '@/lib/utils'
import type { Branch } from '@/features/branches/types'
import type { Category } from '@/features/categories/types'
import type { Product } from '@/features/products/types'
import type { BranchMenuItem, BranchMenuProduct } from '@/features/menu/types'

// ── Types ──────────────────────────────────────────────────────────────────

type ModalView =
  | { type: 'menu' }
  | { type: 'add-category' }
  | { type: 'add-product'; menuItem: BranchMenuItem }

interface MenuModalProps {
  isOpen: boolean
  onClose: () => void
  branch: Branch | null
}

// ── Root component ─────────────────────────────────────────────────────────

export function MenuModal({ isOpen, onClose, branch }: MenuModalProps) {
  const [menuItems, setMenuItems] = useState<BranchMenuItem[]>([])
  const [loading, setLoading] = useState(false)
  const [view, setView] = useState<ModalView>({ type: 'menu' })
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [isDirty, setIsDirty] = useState(false)
  const [isSavingOrder, setIsSavingOrder] = useState(false)
  const [togglingId, setTogglingId] = useState<string | null>(null)
  const [removingId, setRemovingId] = useState<string | null>(null)

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }))

  const load = useCallback(async () => {
    if (!branch) return
    setLoading(true)
    try {
      const items = await menuService.getMenu(branch.id)
      setMenuItems(items)
    } finally {
      setLoading(false)
    }
  }, [branch])

  useEffect(() => {
    if (isOpen && branch) load()
  }, [isOpen, branch, load])

  useEffect(() => {
    if (!isOpen) {
      setMenuItems([])
      setView({ type: 'menu' })
      setExpandedId(null)
      setIsDirty(false)
    }
  }, [isOpen])

  // ── Drag handlers ─────────────────────────────────────────────────────────

  const handleCategoryDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    setMenuItems((prev) => {
      const oldIdx = prev.findIndex((i) => i.id === active.id)
      const newIdx = prev.findIndex((i) => i.id === over.id)
      return arrayMove(prev, oldIdx, newIdx)
    })
    setIsDirty(true)
  }

  const handleProductDragEnd = (menuItemId: string) => (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    setMenuItems((prev) =>
      prev.map((item) => {
        if (item.id !== menuItemId) return item
        const oldIdx = item.products.findIndex((p) => p.id === active.id)
        const newIdx = item.products.findIndex((p) => p.id === over.id)
        return { ...item, products: arrayMove(item.products, oldIdx, newIdx) }
      }),
    )
    setIsDirty(true)
  }

  // ── Save order ────────────────────────────────────────────────────────────

  const handleSaveOrder = async () => {
    setIsSavingOrder(true)
    try {
      const updates: Promise<void>[] = [
        ...menuItems.map((item, idx) => menuService.updateMenuItem(item.id, { position: idx + 1 })),
        ...menuItems.flatMap((item) =>
          item.products.map((prod, idx) =>
            menuService.updateMenuProduct(prod.id, { position: idx + 1 }),
          ),
        ),
      ]
      await Promise.all(updates)
      setIsDirty(false)
    } finally {
      setIsSavingOrder(false)
    }
  }

  // ── Toggle handlers ───────────────────────────────────────────────────────

  const handleToggleItem = async (item: BranchMenuItem) => {
    setTogglingId(item.id)
    setMenuItems((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, isActive: !i.isActive } : i)),
    )
    try {
      await menuService.updateMenuItem(item.id, { isActive: !item.isActive })
    } catch {
      setMenuItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, isActive: item.isActive } : i)),
      )
    } finally {
      setTogglingId(null)
    }
  }

  const handleToggleProduct = async (menuItemId: string, product: BranchMenuProduct) => {
    setTogglingId(product.id)
    setMenuItems((prev) =>
      prev.map((item) => {
        if (item.id !== menuItemId) return item
        return {
          ...item,
          products: item.products.map((p) =>
            p.id === product.id ? { ...p, isActive: !p.isActive } : p,
          ),
        }
      }),
    )
    try {
      await menuService.updateMenuProduct(product.id, { isActive: !product.isActive })
    } catch {
      setMenuItems((prev) =>
        prev.map((item) => {
          if (item.id !== menuItemId) return item
          return {
            ...item,
            products: item.products.map((p) =>
              p.id === product.id ? { ...p, isActive: product.isActive } : p,
            ),
          }
        }),
      )
    } finally {
      setTogglingId(null)
    }
  }

  // ── Remove handlers ───────────────────────────────────────────────────────

  const handleRemoveItem = async (item: BranchMenuItem) => {
    setRemovingId(item.id)
    try {
      await menuService.removeMenuItem(item.id)
      setMenuItems((prev) => prev.filter((i) => i.id !== item.id))
      if (expandedId === item.id) setExpandedId(null)
    } finally {
      setRemovingId(null)
    }
  }

  const handleRemoveProduct = async (menuItemId: string, product: BranchMenuProduct) => {
    setRemovingId(product.id)
    try {
      await menuService.removeMenuProduct(product.id)
      setMenuItems((prev) =>
        prev.map((item) => {
          if (item.id !== menuItemId) return item
          return { ...item, products: item.products.filter((p) => p.id !== product.id) }
        }),
      )
    } finally {
      setRemovingId(null)
    }
  }

  // ── Assign handlers ───────────────────────────────────────────────────────

  const handleCategoryAssigned = (newItem: BranchMenuItem) => {
    setMenuItems((prev) => [...prev, newItem])
    setView({ type: 'menu' })
  }

  const handleProductAssigned = (menuItemId: string, newProduct: BranchMenuProduct) => {
    setMenuItems((prev) =>
      prev.map((item) => {
        if (item.id !== menuItemId) return item
        return { ...item, products: [...item.products, newProduct] }
      }),
    )
    setView({ type: 'menu' })
    setExpandedId(menuItemId)
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Menú — ${branch?.name ?? ''}`}
      size="full"
      closeOnOverlayClick={!isSavingOrder}
    >
      {view.type === 'menu' && (
        <MenuView
          menuItems={menuItems}
          loading={loading}
          expandedId={expandedId}
          isDirty={isDirty}
          isSavingOrder={isSavingOrder}
          togglingId={togglingId}
          removingId={removingId}
          sensors={sensors}
          onExpandToggle={(id) => setExpandedId((prev) => (prev === id ? null : id))}
          onCategoryDragEnd={handleCategoryDragEnd}
          onProductDragEnd={handleProductDragEnd}
          onToggleItem={handleToggleItem}
          onToggleProduct={handleToggleProduct}
          onRemoveItem={handleRemoveItem}
          onRemoveProduct={handleRemoveProduct}
          onSaveOrder={handleSaveOrder}
          onAddCategory={() => setView({ type: 'add-category' })}
          onAddProduct={(item) => setView({ type: 'add-product', menuItem: item })}
        />
      )}
      {view.type === 'add-category' && branch && (
        <AddCategoryView
          branchId={branch.id}
          assignedCategoryIds={menuItems.map((i) => i.categoryId)}
          onAssigned={handleCategoryAssigned}
          onBack={() => setView({ type: 'menu' })}
        />
      )}
      {view.type === 'add-product' && (
        <AddProductView
          menuItem={view.menuItem}
          assignedProductIds={view.menuItem.products.map((p) => p.productId)}
          onAssigned={(prod) => handleProductAssigned(view.menuItem.id, prod)}
          onBack={() => setView({ type: 'menu' })}
        />
      )}
    </Modal>
  )
}

// ── Menu view ──────────────────────────────────────────────────────────────

interface MenuViewProps {
  menuItems: BranchMenuItem[]
  loading: boolean
  expandedId: string | null
  isDirty: boolean
  isSavingOrder: boolean
  togglingId: string | null
  removingId: string | null
  sensors: ReturnType<typeof useSensors>
  onExpandToggle: (id: string) => void
  onCategoryDragEnd: (event: DragEndEvent) => void
  onProductDragEnd: (menuItemId: string) => (event: DragEndEvent) => void
  onToggleItem: (item: BranchMenuItem) => void
  onToggleProduct: (menuItemId: string, product: BranchMenuProduct) => void
  onRemoveItem: (item: BranchMenuItem) => void
  onRemoveProduct: (menuItemId: string, product: BranchMenuProduct) => void
  onSaveOrder: () => void
  onAddCategory: () => void
  onAddProduct: (item: BranchMenuItem) => void
}

function MenuView({
  menuItems,
  loading,
  expandedId,
  isDirty,
  isSavingOrder,
  togglingId,
  removingId,
  sensors,
  onExpandToggle,
  onCategoryDragEnd,
  onProductDragEnd,
  onToggleItem,
  onToggleProduct,
  onRemoveItem,
  onRemoveProduct,
  onSaveOrder,
  onAddCategory,
  onAddProduct,
}: MenuViewProps) {
  return (
    <div className="flex flex-col gap-4">
      {/* Sub-header */}
      <div className="flex items-center justify-between">
        <span className="text-sm text-espresso-mid/50">
          {loading
            ? '…'
            : `${menuItems.length} ${menuItems.length === 1 ? 'categoría' : 'categorías'} asignadas`}
        </span>
        <button
          onClick={onAddCategory}
          className="flex items-center gap-1.5 h-8 px-3 text-xs rounded-lg bg-terra text-white hover:bg-terra/90 transition-colors font-medium"
        >
          <IconPlus /> Agregar categoría
        </button>
      </div>

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} variant="rectangular" height={52} className="w-full rounded-lg" />
          ))}
        </div>
      ) : menuItems.length === 0 ? (
        <EmptyMenuState onAdd={onAddCategory} />
      ) : (
        <div className="max-h-[460px] overflow-y-auto -mx-1 px-1">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={onCategoryDragEnd}
          >
            <SortableContext
              items={menuItems.map((i) => i.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-1">
                {menuItems.map((item) => (
                  <SortableCategoryItem
                    key={item.id}
                    item={item}
                    isExpanded={expandedId === item.id}
                    isToggling={togglingId === item.id}
                    isRemoving={removingId === item.id}
                    togglingProductId={togglingId}
                    removingProductId={removingId}
                    sensors={sensors}
                    onExpand={() => onExpandToggle(item.id)}
                    onToggle={() => onToggleItem(item)}
                    onRemove={() => onRemoveItem(item)}
                    onAddProduct={() => onAddProduct(item)}
                    onProductDragEnd={onProductDragEnd(item.id)}
                    onToggleProduct={(prod) => onToggleProduct(item.id, prod)}
                    onRemoveProduct={(prod) => onRemoveProduct(item.id, prod)}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        </div>
      )}

      {isDirty && (
        <div className="flex justify-end pt-1 border-t border-border/60">
          <button
            onClick={onSaveOrder}
            disabled={isSavingOrder}
            className="flex items-center gap-2 h-9 px-4 text-sm rounded-lg bg-terra text-white hover:bg-terra/90 transition-colors font-medium disabled:opacity-60"
          >
            {isSavingOrder && <SpinnerIcon />}
            Guardar orden
          </button>
        </div>
      )}
    </div>
  )
}

// ── Sortable category item ─────────────────────────────────────────────────

interface SortableCategoryItemProps {
  item: BranchMenuItem
  isExpanded: boolean
  isToggling: boolean
  isRemoving: boolean
  togglingProductId: string | null
  removingProductId: string | null
  sensors: ReturnType<typeof useSensors>
  onExpand: () => void
  onToggle: () => void
  onRemove: () => void
  onAddProduct: () => void
  onProductDragEnd: (event: DragEndEvent) => void
  onToggleProduct: (product: BranchMenuProduct) => void
  onRemoveProduct: (product: BranchMenuProduct) => void
}

function SortableCategoryItem({
  item,
  isExpanded,
  isToggling,
  isRemoving,
  togglingProductId,
  removingProductId,
  sensors,
  onExpand,
  onToggle,
  onRemove,
  onAddProduct,
  onProductDragEnd,
  onToggleProduct,
  onRemoveProduct,
}: SortableCategoryItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'rounded-lg border transition-all',
        isDragging ? 'border-terra/40 bg-terra/5 shadow-lg z-10' : 'border-border/60 bg-card-bg',
        !item.isActive && 'opacity-60',
      )}
    >
      {/* Category row */}
      <div className="flex items-center gap-2 px-3 py-2.5">
        {/* Drag handle */}
        <button
          {...attributes}
          {...listeners}
          className="p-1 text-espresso-mid/30 hover:text-espresso-mid/60 cursor-grab active:cursor-grabbing transition-colors shrink-0 touch-none"
          tabIndex={-1}
        >
          <IconGrip />
        </button>

        {/* Name */}
        <span className="flex-1 text-sm font-medium text-espresso truncate">
          {item.category.name}
        </span>

        {/* Product count */}
        <span className="text-[11px] text-espresso-mid/40 shrink-0">
          {item.products.length} prod.
        </span>

        {/* Toggle active */}
        <button
          onClick={onToggle}
          disabled={isToggling || isRemoving}
          title={item.isActive ? 'Desactivar' : 'Activar'}
          className={cn(
            'relative inline-flex h-4.5 w-8 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 disabled:opacity-40',
            item.isActive ? 'bg-terra' : 'bg-espresso-mid/20',
          )}
          style={{ height: '18px', width: '32px' }}
        >
          <span
            className={cn(
              'inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transform transition-transform duration-200',
              item.isActive ? 'translate-x-3.5' : 'translate-x-0',
            )}
            style={{ height: '14px', width: '14px' }}
          />
        </button>

        {/* Expand/collapse */}
        <button
          onClick={onExpand}
          className="p-1 text-espresso-mid/40 hover:text-terra transition-colors shrink-0"
          title={isExpanded ? 'Colapsar' : 'Ver productos'}
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            className={cn('transition-transform duration-200', isExpanded && 'rotate-90')}
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>

        {/* Remove */}
        <button
          onClick={onRemove}
          disabled={isRemoving || isToggling}
          title="Quitar del menú"
          className="p-1 text-espresso-mid/30 hover:text-destructive hover:bg-destructive/[0.08] rounded transition-colors disabled:opacity-40 shrink-0"
        >
          {isRemoving ? <SpinnerIcon size={12} /> : <IconX />}
        </button>
      </div>

      {/* Expanded: products */}
      {isExpanded && (
        <div className="border-t border-border/40 px-3 pb-2.5 pt-2">
          {item.products.length === 0 ? (
            <p className="text-xs text-espresso-mid/40 py-1.5">Sin productos asignados</p>
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={onProductDragEnd}
            >
              <SortableContext
                items={item.products.map((p) => p.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-0.5 mb-2">
                  {item.products.map((product) => (
                    <SortableProductItem
                      key={product.id}
                      product={product}
                      isToggling={togglingProductId === product.id}
                      isRemoving={removingProductId === product.id}
                      onToggle={() => onToggleProduct(product)}
                      onRemove={() => onRemoveProduct(product)}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          )}

          <button
            onClick={onAddProduct}
            className="flex items-center gap-1.5 mt-1 text-[11px] text-espresso-mid/50 hover:text-terra transition-colors"
          >
            <IconPlus size={10} /> Agregar producto
          </button>
        </div>
      )}
    </div>
  )
}

// ── Sortable product item ──────────────────────────────────────────────────

interface SortableProductItemProps {
  product: BranchMenuProduct
  isToggling: boolean
  isRemoving: boolean
  onToggle: () => void
  onRemove: () => void
}

function SortableProductItem({
  product,
  isToggling,
  isRemoving,
  onToggle,
  onRemove,
}: SortableProductItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: product.id,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'flex items-center gap-2 py-1.5 px-1 rounded-md transition-all',
        isDragging ? 'bg-terra/5 shadow z-10' : 'hover:bg-espresso-mid/[0.04]',
        !product.isActive && 'opacity-55',
      )}
    >
      <button
        {...attributes}
        {...listeners}
        className="p-0.5 text-espresso-mid/25 hover:text-espresso-mid/50 cursor-grab active:cursor-grabbing transition-colors shrink-0 touch-none"
        tabIndex={-1}
      >
        <IconGrip size={11} />
      </button>

      <span className="flex-1 text-xs text-espresso/80 truncate">{product.product.name}</span>

      <span className="text-[10px] text-espresso-mid/40 shrink-0">
        €{product.product.price.toFixed(2)}
      </span>

      <button
        onClick={onToggle}
        disabled={isToggling || isRemoving}
        style={{ height: '16px', width: '28px' }}
        className={cn(
          'relative inline-flex shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 disabled:opacity-40',
          product.isActive ? 'bg-terra' : 'bg-espresso-mid/20',
        )}
      >
        <span
          className={cn(
            'inline-block rounded-full bg-white shadow-sm transform transition-transform duration-200',
            product.isActive ? 'translate-x-3' : 'translate-x-0',
          )}
          style={{ height: '12px', width: '12px' }}
        />
      </button>

      <button
        onClick={onRemove}
        disabled={isRemoving || isToggling}
        className="p-0.5 text-espresso-mid/25 hover:text-destructive transition-colors disabled:opacity-40 shrink-0"
      >
        {isRemoving ? <SpinnerIcon size={10} /> : <IconX size={11} />}
      </button>
    </div>
  )
}

// ── Add category view ──────────────────────────────────────────────────────

interface AddCategoryViewProps {
  branchId: string
  assignedCategoryIds: string[]
  onAssigned: (item: BranchMenuItem) => void
  onBack: () => void
}

function AddCategoryView({
  branchId,
  assignedCategoryIds,
  onAssigned,
  onBack,
}: AddCategoryViewProps) {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [assigningId, setAssigningId] = useState<string | null>(null)

  useEffect(() => {
    categoryService
      .list()
      .then(setCategories)
      .finally(() => setLoading(false))
  }, [])

  const available = categories.filter((c) => !assignedCategoryIds.includes(c.id))

  const handleAssign = async (category: Category) => {
    setAssigningId(category.id)
    try {
      const newItem = await menuService.assignCategory(branchId, { categoryId: category.id })
      onAssigned(newItem)
    } finally {
      setAssigningId(null)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-xs text-espresso-mid/50 hover:text-terra transition-colors w-fit -mt-1"
      >
        <IconChevronLeft /> Volver
      </button>

      <p className="text-sm text-espresso-mid/60">
        Seleccioná las categorías que querés incluir en el menú de esta sucursal.
      </p>

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} variant="rectangular" height={44} className="w-full rounded-lg" />
          ))}
        </div>
      ) : available.length === 0 ? (
        <div className="py-10 text-center">
          <p className="text-sm text-espresso-mid/50">Todas las categorías ya están asignadas</p>
        </div>
      ) : (
        <div className="max-h-[400px] overflow-y-auto space-y-1 -mx-1 px-1">
          {available.map((category) => (
            <div
              key={category.id}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg border border-border/50 bg-card-bg hover:border-terra/30 transition-colors"
            >
              <div
                className={cn(
                  'w-2 h-2 rounded-full shrink-0',
                  category.isAvailable ? 'bg-terra' : 'bg-espresso-mid/30',
                )}
              />
              <span className="flex-1 text-sm font-medium text-espresso">{category.name}</span>
              <button
                onClick={() => handleAssign(category)}
                disabled={assigningId === category.id}
                className="flex items-center gap-1.5 h-7 px-3 text-xs rounded-md bg-terra/10 text-terra hover:bg-terra/20 transition-colors font-medium disabled:opacity-50"
              >
                {assigningId === category.id ? <SpinnerIcon size={11} /> : <IconPlus size={11} />}
                Agregar
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ── Add product view ───────────────────────────────────────────────────────

interface AddProductViewProps {
  menuItem: BranchMenuItem
  assignedProductIds: string[]
  onAssigned: (product: BranchMenuProduct) => void
  onBack: () => void
}

function AddProductView({ menuItem, assignedProductIds, onAssigned, onBack }: AddProductViewProps) {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [assigningId, setAssigningId] = useState<string | null>(null)

  useEffect(() => {
    productService
      .list({ categoryId: menuItem.categoryId, limit: 100 })
      .then((res) => setProducts(res.products))
      .finally(() => setLoading(false))
  }, [menuItem.categoryId])

  const available = products.filter((p) => !assignedProductIds.includes(p.id))

  const handleAssign = async (product: Product) => {
    setAssigningId(product.id)
    try {
      const newProd = await menuService.assignProduct({
        branchMenuItemId: menuItem.id,
        productId: product.id,
      })
      onAssigned(newProd)
    } finally {
      setAssigningId(null)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-xs text-espresso-mid/50 hover:text-terra transition-colors w-fit -mt-1"
      >
        <IconChevronLeft /> Volver
      </button>

      <p className="text-sm text-espresso-mid/60">
        Productos de <span className="font-medium text-espresso">{menuItem.category.name}</span>
      </p>

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} variant="rectangular" height={44} className="w-full rounded-lg" />
          ))}
        </div>
      ) : available.length === 0 ? (
        <div className="py-10 text-center">
          <p className="text-sm text-espresso-mid/50">
            {products.length === 0
              ? 'Esta categoría no tiene productos'
              : 'Todos los productos ya están asignados'}
          </p>
        </div>
      ) : (
        <div className="max-h-[400px] overflow-y-auto space-y-1 -mx-1 px-1">
          {available.map((product) => (
            <div
              key={product.id}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg border border-border/50 bg-card-bg hover:border-terra/30 transition-colors"
            >
              <div
                className={cn(
                  'w-2 h-2 rounded-full shrink-0',
                  product.isAvailable ? 'bg-terra' : 'bg-espresso-mid/30',
                )}
              />
              <span className="flex-1 text-sm font-medium text-espresso truncate">
                {product.name}
              </span>
              <span className="text-xs text-espresso-mid/50 shrink-0">
                €{product.price.toFixed(2)}
              </span>
              <button
                onClick={() => handleAssign(product)}
                disabled={assigningId === product.id}
                className="flex items-center gap-1.5 h-7 px-3 text-xs rounded-md bg-terra/10 text-terra hover:bg-terra/20 transition-colors font-medium disabled:opacity-50"
              >
                {assigningId === product.id ? <SpinnerIcon size={11} /> : <IconPlus size={11} />}
                Agregar
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ── Empty state ────────────────────────────────────────────────────────────

function EmptyMenuState({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="w-12 h-12 rounded-2xl bg-terra/10 flex items-center justify-center mb-3">
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-terra"
        >
          <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
          <rect x="9" y="3" width="6" height="4" rx="2" />
          <path d="M9 12h6M9 16h4" />
        </svg>
      </div>
      <h3 className="font-semibold text-[14px] text-espresso mb-1">Sin categorías asignadas</h3>
      <p className="text-xs text-espresso-mid/50 mb-4">
        Agregá categorías para armar el menú de esta sucursal
      </p>
      <button
        onClick={onAdd}
        className="flex items-center gap-1.5 h-8 px-3 text-xs rounded-lg bg-terra text-white hover:bg-terra/90 transition-colors font-medium"
      >
        <IconPlus /> Agregar categoría
      </button>
    </div>
  )
}

// ── Icons ──────────────────────────────────────────────────────────────────

function IconGrip({ size = 13 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="9" cy="5" r="1" fill="currentColor" stroke="none" />
      <circle cx="9" cy="12" r="1" fill="currentColor" stroke="none" />
      <circle cx="9" cy="19" r="1" fill="currentColor" stroke="none" />
      <circle cx="15" cy="5" r="1" fill="currentColor" stroke="none" />
      <circle cx="15" cy="12" r="1" fill="currentColor" stroke="none" />
      <circle cx="15" cy="19" r="1" fill="currentColor" stroke="none" />
    </svg>
  )
}

function IconX({ size = 12 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  )
}

function IconPlus({ size = 12 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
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

function SpinnerIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      className="animate-spin"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  )
}
