'use client'

import { useState, useEffect, useCallback } from 'react'
import { useAuthStore } from '@/store'
import { statsService } from '@/features/stats/stats.service'
import { orderService } from '@/features/orders/order.service'
import { branchService } from '@/features/branches/branch.service'
import { Skeleton } from '@/components/ui/skeleton/Skeleton'
import type { BranchStats } from '@/features/stats/types'
import type { Order, OrderStatus } from '@/features/orders/types'
import type { Branch } from '@/features/branches/types'

const POLL_INTERVAL_MS = 30_000
const money = (v: number) => `$${new Intl.NumberFormat('es-AR').format(v)}`

// ── Icons ──────────────────────────────────────────────────────────────────

function IconTables() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
    >
      <path d="M3 6h18M3 12h18M3 18h18" />
    </svg>
  )
}

function IconOrders() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16l4-2 4 2 4-2 4 2V8z" />
    </svg>
  )
}

function IconTicket() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
    >
      <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2z" />
    </svg>
  )
}

// ── Status config (recent orders) ───────────────────────────────────────────

const STATUS_CONFIG: Record<OrderStatus, { label: string; className: string; dotColor: string }> = {
  PENDING: {
    label: 'Pendiente',
    className: 'bg-[rgba(196,158,46,0.12)] text-[#7a5e14]',
    dotColor: '#c49e2e',
  },
  IN_PROGRESS: {
    label: 'En cocina',
    className: 'bg-olive/[0.11] text-[#4e5a2c]',
    dotColor: '#6b7840',
  },
  READY: { label: 'Listo', className: 'bg-terra/[0.10] text-terra-dark', dotColor: '#b24e31' },
  ATTENDED: {
    label: 'Entregado',
    className: 'bg-espresso/[0.06] text-espresso-mid/50',
    dotColor: 'rgba(74,48,32,0.3)',
  },
  CANCELLED: {
    label: 'Cancelado',
    className: 'bg-destructive/[0.10] text-destructive',
    dotColor: 'rgba(180,50,40,0.5)',
  },
}

function timeAgo(iso: string) {
  const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60_000)
  if (minutes < 1) return 'recién'
  if (minutes < 60) return `hace ${minutes} min`
  const hours = Math.floor(minutes / 60)
  return `hace ${hours} h`
}

// ── Page ───────────────────────────────────────────────────────────────────

export default function HomePage() {
  const scope = useAuthStore((s) => s.scope)
  const activeBranch = useAuthStore((s) => s.activeBranch)
  const accessToken = useAuthStore((s) => s.accessToken)

  const [branches, setBranches] = useState<Branch[]>([])
  const [selectedBranchId, setSelectedBranchId] = useState<string | null>(activeBranch?.id ?? null)

  const [stats, setStats] = useState<BranchStats | null>(null)
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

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
        const [statsData, ordersData] = await Promise.all([
          statsService.get(branchId),
          orderService.list(branchId),
        ])
        setStats(statsData)
        setOrders(ordersData)
      } catch {
        setLoadError('No se pudieron cargar las métricas. Verificá tu conexión e intentá de nuevo.')
      } finally {
        if (!silent) setLoading(false)
      }
    },
    [branchId],
  )

  useEffect(() => {
    if (!accessToken || !branchId) return
    load()
    const id = setInterval(() => load(true), POLL_INTERVAL_MS)
    return () => clearInterval(id)
  }, [accessToken, branchId, load])

  const today = new Intl.DateTimeFormat('es-AR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date())
  const todayCapitalized = today.charAt(0).toUpperCase() + today.slice(1)

  const revenueDelta =
    stats && stats.revenueYesterday > 0
      ? Math.round(((stats.revenueToday - stats.revenueYesterday) / stats.revenueYesterday) * 100)
      : null

  const recentOrders = [...orders]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 6)

  return (
    <>
      {/* Page header */}
      <div className="flex items-end justify-between mb-[26px]">
        <div>
          <h1 className="font-display text-[36px] font-normal text-foreground leading-none mb-[5px]">
            Panel Principal
          </h1>
          <p className="text-[12.5px] font-light text-espresso-mid/44">Aquí el resumen de hoy.</p>
        </div>
        <div className="flex items-center gap-3">
          {scope === 'restaurant' && branches.length > 0 && (
            <select
              value={selectedBranchId ?? ''}
              onChange={(e) => setSelectedBranchId(e.target.value)}
              className="h-8 px-2.5 text-[12.5px] rounded-lg border border-border bg-card-bg text-espresso focus:outline-none focus:ring-2 focus:ring-terra/30"
            >
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          )}
          <p className="font-display text-[14px] italic text-espresso-mid/42 pb-[3px]">
            {todayCapitalized}
          </p>
        </div>
      </div>

      {!branchId ? (
        <div className="bg-card-bg border border-border rounded-xl py-16 text-center text-sm text-espresso-mid/50">
          Seleccioná una sucursal para ver sus métricas.
        </div>
      ) : loading ? (
        <div className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton
                key={i}
                variant="rectangular"
                height={124}
                className="w-full rounded-[10px]"
              />
            ))}
          </div>
          <Skeleton variant="rectangular" height={280} className="w-full rounded-[10px]" />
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
        stats && (
          <>
            {/* Stat cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mb-5">
              <StatCard
                label="Ventas de hoy"
                value={money(stats.revenueToday)}
                footer={
                  revenueDelta === null
                    ? `${stats.ordersToday} pedidos entregados`
                    : `${revenueDelta >= 0 ? '+' : ''}${revenueDelta}% vs. ayer`
                }
                footerDot={
                  revenueDelta !== null && revenueDelta < 0 ? 'bg-destructive' : 'bg-olive'
                }
                Icon={IconTicket}
                iconClass="bg-terra/[0.11] text-terra"
              />
              <StatCard
                label="Pedidos activos"
                value={String(stats.activeOrders)}
                footer={`${stats.occupiedTables} mesa${stats.occupiedTables === 1 ? '' : 's'} ocupada${stats.occupiedTables === 1 ? '' : 's'}`}
                footerDot="bg-terra"
                Icon={IconOrders}
                iconClass="bg-olive/[0.11] text-olive"
              />
              <StatCard
                label="Ticket promedio"
                value={money(stats.avgTicket)}
                footer={`${stats.ordersToday} pedido${stats.ordersToday === 1 ? '' : 's'} entregado${stats.ordersToday === 1 ? '' : 's'} hoy`}
                footerDot="bg-espresso/[0.28]"
                Icon={IconTables}
                iconClass="bg-espresso/[0.06] text-espresso-mid"
              />
            </div>

            {/* Content grid */}
            <div className="grid grid-cols-1 xl:grid-cols-[1fr_316px] gap-3.5">
              {/* Recent orders */}
              <div className="bg-card-bg border border-border rounded-[10px] overflow-hidden">
                <div className="flex items-center justify-between px-5 py-4 border-b border-border">
                  <span className="text-[13.5px] font-semibold text-foreground">
                    Pedidos recientes
                  </span>
                  <a
                    href="/orders"
                    className="text-[12px] font-medium text-terra hover:opacity-70 transition-opacity"
                  >
                    Ver todos →
                  </a>
                </div>
                {recentOrders.length === 0 ? (
                  <p className="text-center text-[12.5px] text-espresso-mid/40 py-10">
                    No hay pedidos activos ahora mismo
                  </p>
                ) : (
                  recentOrders.map((order) => {
                    const cfg = STATUS_CONFIG[order.status]
                    const itemsSummary = order.items
                      .map((i) => `${i.quantity}× ${i.nameSnapshot}`)
                      .join(', ')
                    return (
                      <div
                        key={order.id}
                        className="flex items-center gap-3.5 px-5 py-[13px] border-b border-espresso/[0.045] last:border-0 hover:bg-terra/[0.025] transition-colors"
                      >
                        <div className="w-[38px] h-[38px] bg-terra/[0.09] rounded-lg flex items-center justify-center shrink-0 font-display text-[16px] font-medium text-terra">
                          #{order.orderNumber}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[13px] font-medium text-foreground truncate mb-0.5">
                            {itemsSummary}
                          </p>
                          <p className="text-[11.5px] text-espresso-mid/40">
                            {order.table?.name ?? 'Para llevar'} · {timeAgo(order.createdAt)}
                          </p>
                        </div>
                        <span
                          className={`inline-flex items-center gap-[5px] px-[9px] py-[3px] rounded-full text-[10.5px] font-semibold shrink-0 ${cfg.className}`}
                        >
                          <span
                            className="w-[5px] h-[5px] rounded-full shrink-0"
                            style={{ background: cfg.dotColor }}
                          />
                          {cfg.label}
                        </span>
                      </div>
                    )
                  })
                )}
              </div>

              {/* Top products */}
              <div className="bg-card-bg border border-border rounded-[10px] overflow-hidden">
                <div className="flex items-center justify-between px-5 py-4 border-b border-border">
                  <span className="text-[13.5px] font-semibold text-foreground">
                    Más vendidos hoy
                  </span>
                </div>
                {stats.topProducts.length === 0 ? (
                  <p className="text-center text-[12.5px] text-espresso-mid/40 py-10">
                    Todavía no hay ventas hoy
                  </p>
                ) : (
                  stats.topProducts.map((product) => (
                    <div
                      key={product.productId}
                      className="flex items-center justify-between px-5 py-[13px] border-b border-espresso/[0.045] last:border-0 hover:bg-terra/[0.025] transition-colors"
                    >
                      <p className="text-[13px] font-medium text-foreground truncate pr-3">
                        {product.name}
                      </p>
                      <span className="font-display text-[22px] font-normal text-terra shrink-0">
                        {product.quantity}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </>
        )
      )}
    </>
  )
}

// ── StatCard ───────────────────────────────────────────────────────────────

function StatCard({
  label,
  value,
  footer,
  footerDot,
  Icon,
  iconClass,
}: {
  label: string
  value: string
  footer: string
  footerDot: string
  Icon: () => JSX.Element
  iconClass: string
}) {
  return (
    <div className="bg-card-bg border border-border rounded-[10px] px-[22px] pt-5 pb-[18px] flex flex-col gap-2.5 hover:shadow-[0_6px_22px_rgba(35,20,7,0.07)] hover:-translate-y-px transition-[box-shadow,transform] duration-200 cursor-default">
      <div className="flex items-center justify-between">
        <span className="text-[10.5px] font-semibold tracking-[0.13em] uppercase text-espresso-mid/38">
          {label}
        </span>
        <div
          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${iconClass}`}
        >
          <Icon />
        </div>
      </div>
      <div className="font-display text-[40px] font-normal text-foreground leading-none">
        {value}
      </div>
      <div className="flex items-center gap-1.5 text-[12px] text-espresso-mid/40">
        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${footerDot}`} />
        {footer}
      </div>
    </div>
  )
}
