'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useAuthStore } from '@/store'
import { orderService } from '@/features/orders/order.service'
import { branchService } from '@/features/branches/branch.service'
import { ApiError } from '@/lib/api/errors'
import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton/Skeleton'
import type { Order, OrderStatus } from '@/features/orders/types'
import type { Branch } from '@/features/branches/types'

const POLL_INTERVAL_MS = 8000

// ── Columns ────────────────────────────────────────────────────────────────

const COLUMNS: { status: OrderStatus; label: string; dotColor: string; accent: string }[] = [
  { status: 'PENDING', label: 'Pendientes', dotColor: '#c49e2e', accent: 'border-t-[#c49e2e]' },
  { status: 'IN_PROGRESS', label: 'En preparación', dotColor: '#6b7840', accent: 'border-t-olive' },
  { status: 'READY', label: 'Listos', dotColor: '#b24e31', accent: 'border-t-terra' },
]

const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  PENDING: 'IN_PROGRESS',
  IN_PROGRESS: 'READY',
  READY: 'ATTENDED',
}

const ACTION_LABEL: Partial<Record<OrderStatus, string>> = {
  PENDING: 'Iniciar preparación',
  IN_PROGRESS: 'Marcar como listo',
  READY: 'Marcar como entregado',
}

const CANCELLABLE: OrderStatus[] = ['PENDING', 'IN_PROGRESS']

// ── Page ───────────────────────────────────────────────────────────────────

export default function OrdersPage() {
  const accessToken = useAuthStore((s) => s.accessToken)
  const scope = useAuthStore((s) => s.scope)
  const activeBranch = useAuthStore((s) => s.activeBranch)

  // Owners (restaurant scope) don't have a single active branch — they pick one.
  const [branches, setBranches] = useState<Branch[]>([])
  const [selectedBranchId, setSelectedBranchId] = useState<string | null>(activeBranch?.id ?? null)

  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Restaurant owners: load branch list and default to the first one.
  useEffect(() => {
    if (scope !== 'restaurant' || !accessToken) return
    branchService.list().then((list) => {
      setBranches(list)
      setSelectedBranchId((prev) => prev ?? list[0]?.id ?? null)
    })
  }, [scope, accessToken])

  const branchId = scope === 'branch' ? (activeBranch?.id ?? null) : selectedBranchId

  const load = useCallback(
    async (silent = false) => {
      if (!branchId) return
      if (!silent) setLoading(true)
      setLoadError(null)
      try {
        const data = await orderService.list(branchId)
        setOrders(data)
      } catch (err) {
        const apiErr = err instanceof ApiError ? err : null
        if (apiErr?.statusCode === 401) {
          setLoadError('Tu sesión expiró. Vas a ser redirigido al login…')
        } else {
          setLoadError(
            'No se pudieron cargar los pedidos. Verificá tu conexión e intentá de nuevo.',
          )
        }
      } finally {
        if (!silent) setLoading(false)
      }
    },
    [branchId],
  )

  useEffect(() => {
    if (!accessToken || !branchId) return
    load()

    pollRef.current = setInterval(() => load(true), POLL_INTERVAL_MS)
    return () => {
      if (pollRef.current) clearInterval(pollRef.current)
    }
  }, [accessToken, branchId, load])

  const handleAdvance = async (order: Order) => {
    const next = NEXT_STATUS[order.status]
    if (!next || !branchId) return
    setUpdatingId(order.id)
    try {
      await orderService.updateStatus(branchId, order.id, next)
      setOrders((prev) =>
        next === 'ATTENDED'
          ? prev.filter((o) => o.id !== order.id)
          : prev.map((o) => (o.id === order.id ? { ...o, status: next } : o)),
      )
    } catch {
      setLoadError('No se pudo actualizar el pedido. Intentá de nuevo.')
    } finally {
      setUpdatingId(null)
    }
  }

  const handleCancel = async (order: Order) => {
    if (!branchId) return
    if (!window.confirm(`¿Cancelar el pedido #${order.orderNumber}?`)) return
    setUpdatingId(order.id)
    try {
      await orderService.updateStatus(branchId, order.id, 'CANCELLED')
      setOrders((prev) => prev.filter((o) => o.id !== order.id))
    } catch {
      setLoadError('No se pudo cancelar el pedido. Intentá de nuevo.')
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <div>
      {/* Page header */}
      <div className="flex items-end justify-between mb-[26px]">
        <div>
          <h1 className="font-display text-[28px] font-semibold text-espresso leading-tight">
            Pedidos
          </h1>
          <p className="text-sm text-espresso-mid/55 mt-1">
            Seguimiento en vivo de los pedidos activos
          </p>
        </div>

        {scope === 'restaurant' && branches.length > 0 && (
          <select
            value={selectedBranchId ?? ''}
            onChange={(e) => setSelectedBranchId(e.target.value)}
            className="h-9 px-3 text-sm rounded-lg border border-border bg-card-bg text-espresso focus:outline-none focus:ring-2 focus:ring-terra/30"
          >
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Content */}
      {!branchId ? (
        <EmptyState message="Seleccioná una sucursal para ver sus pedidos." />
      ) : loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {COLUMNS.map((col) => (
            <div
              key={col.status}
              className="bg-card-bg border border-border rounded-[10px] p-4 space-y-2"
            >
              <Skeleton variant="rectangular" height={20} className="w-24 rounded" />
              <Skeleton variant="rectangular" height={110} className="w-full rounded-lg" />
              <Skeleton variant="rectangular" height={110} className="w-full rounded-lg" />
            </div>
          ))}
        </div>
      ) : loadError ? (
        <div className="rounded-xl border border-destructive/20 bg-destructive/[0.06] px-5 py-4 flex items-center justify-between">
          <p className="text-sm text-destructive">{loadError}</p>
          <button
            onClick={() => load()}
            className="text-sm font-medium text-destructive hover:opacity-70 transition-opacity shrink-0 ml-4"
          >
            Reintentar
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 items-start">
          {COLUMNS.map((col) => (
            <KanbanColumn
              key={col.status}
              status={col.status}
              label={col.label}
              dotColor={col.dotColor}
              accent={col.accent}
              orders={orders.filter((o) => o.status === col.status)}
              updatingId={updatingId}
              onAdvance={handleAdvance}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  )
}

// ── Kanban column ──────────────────────────────────────────────────────────

function KanbanColumn({
  label,
  dotColor,
  accent,
  orders,
  updatingId,
  onAdvance,
  onCancel,
}: {
  status: OrderStatus
  label: string
  dotColor: string
  accent: string
  orders: Order[]
  updatingId: string | null
  onAdvance: (order: Order) => void
  onCancel: (order: Order) => void
}) {
  return (
    <div
      className={cn(
        'bg-card-bg border border-border border-t-[3px] rounded-[10px] overflow-hidden flex flex-col',
        accent,
      )}
    >
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
        <span className="w-[7px] h-[7px] rounded-full shrink-0" style={{ background: dotColor }} />
        <span className="text-[13px] font-semibold text-foreground">{label}</span>
        <span className="ml-auto text-[11px] font-medium text-espresso-mid/40">
          {orders.length}
        </span>
      </div>

      <div className="p-3 space-y-2.5 min-h-[80px]">
        {orders.length === 0 ? (
          <p className="text-center text-[12px] text-espresso-mid/35 py-6">Sin pedidos</p>
        ) : (
          orders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              updating={updatingId === order.id}
              onAdvance={() => onAdvance(order)}
              onCancel={() => onCancel(order)}
            />
          ))
        )}
      </div>
    </div>
  )
}

// ── Order card ─────────────────────────────────────────────────────────────

function useElapsedMinutes(createdAt: string) {
  const [minutes, setMinutes] = useState(() =>
    Math.floor((Date.now() - new Date(createdAt).getTime()) / 60_000),
  )

  useEffect(() => {
    const id = setInterval(
      () => setMinutes(Math.floor((Date.now() - new Date(createdAt).getTime()) / 60_000)),
      30_000,
    )
    return () => clearInterval(id)
  }, [createdAt])

  return minutes
}

function elapsedClass(minutes: number) {
  if (minutes < 10) return 'text-olive'
  if (minutes < 20) return 'text-[#c49e2e]'
  return 'text-destructive'
}

function OrderCard({
  order,
  updating,
  onAdvance,
  onCancel,
}: {
  order: Order
  updating: boolean
  onAdvance: () => void
  onCancel: () => void
}) {
  const elapsed = useElapsedMinutes(order.createdAt)
  const canCancel = CANCELLABLE.includes(order.status)

  return (
    <div className="rounded-lg border border-espresso/[0.08] bg-main-bg/60 p-3">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="font-display text-[18px] font-medium text-terra tabular-nums">
            #{order.orderNumber}
          </span>
          <span className="text-[11px] text-espresso-mid/45">
            {order.table?.name ?? 'Para llevar'}
          </span>
        </div>
        <span className={cn('text-[11px] font-semibold tabular-nums', elapsedClass(elapsed))}>
          {elapsed}m
        </span>
      </div>

      <ul className="space-y-1 mb-3">
        {order.items.map((item) => (
          <li key={item.id} className="text-[12.5px] text-espresso leading-snug">
            <span className="font-medium">{item.quantity}×</span> {item.nameSnapshot}
            {item.modifiers.length > 0 && (
              <span className="text-espresso-mid/45">
                {' '}
                · {item.modifiers.map((m) => m.nameSnapshot).join(', ')}
              </span>
            )}
            {item.note && (
              <p className="text-[11px] italic text-[#7a5e14]">&ldquo;{item.note}&rdquo;</p>
            )}
          </li>
        ))}
      </ul>

      <div className="flex items-center gap-1.5">
        <button
          onClick={onAdvance}
          disabled={updating}
          className="flex-1 h-8 text-[11.5px] font-medium rounded-md bg-terra text-white hover:bg-terra/90 transition-colors disabled:opacity-50"
        >
          {updating ? 'Actualizando…' : ACTION_LABEL[order.status]}
        </button>
        {canCancel && (
          <button
            onClick={onCancel}
            disabled={updating}
            title="Cancelar pedido"
            className="h-8 px-2.5 text-[11.5px] rounded-md border border-border text-espresso-mid/50 hover:text-destructive hover:border-destructive/30 transition-colors disabled:opacity-50"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  )
}

// ── Empty state ────────────────────────────────────────────────────────────

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center bg-card-bg border border-border rounded-xl">
      <p className="text-sm text-espresso-mid/50">{message}</p>
    </div>
  )
}
