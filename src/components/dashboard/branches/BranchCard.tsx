'use client'

import { cn } from '@/lib/utils'
import type { Branch } from '@/features/branches/types'

interface BranchCardProps {
  branch: Branch
  onEdit: (branch: Branch) => void
  onToggle: (branch: Branch) => void
  onDelete: (branch: Branch) => void
  onOpenTables: (branch: Branch) => void
  onOpenCategories: (branch: Branch) => void
  onOpenMenu: (branch: Branch) => void
  onOpenSchedule: (branch: Branch) => void
  isToggling?: boolean
}

export function BranchCard({
  branch,
  onEdit,
  onToggle,
  onDelete,
  onOpenTables,
  onOpenCategories,
  onOpenMenu,
  onOpenSchedule,
  isToggling,
}: BranchCardProps) {
  const active = branch.isActive

  return (
    <div
      className={cn(
        'rounded-xl border overflow-hidden flex flex-col transition-all duration-200',
        'hover:shadow-md',
        active ? 'bg-card-bg border-terra/30' : 'bg-card-bg border-border',
      )}
    >
      {/* Status bar */}
      <div className={cn('h-[5px] w-full', active ? 'bg-terra' : 'bg-espresso-mid/15')} />

      <div className="p-5 flex flex-col gap-4">
        {/* Header row */}
        <div className="flex items-start justify-between gap-3">
          {/* Name + badge — dimmed when inactive */}
          <div className={cn('min-w-0 transition-opacity', !active && 'opacity-50')}>
            <h3 className="font-semibold text-[15px] text-espresso leading-tight truncate">
              {branch.name}
            </h3>

            {active ? (
              <span className="inline-flex items-center gap-1.5 mt-2 text-[11px] font-semibold px-2.5 py-[3px] rounded-full bg-terra/15 text-terra">
                <span className="relative flex h-1.5 w-1.5 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-terra opacity-60" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-terra" />
                </span>
                Activa
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 mt-2 text-[11px] font-medium px-2.5 py-[3px] rounded-full bg-espresso-mid/[0.08] text-espresso-mid/50">
                <span className="w-1.5 h-1.5 rounded-full bg-espresso-mid/30 shrink-0" />
                Inactiva
              </span>
            )}
          </div>

          {/* Action buttons — always full opacity */}
          <div className="flex items-center gap-0.5 shrink-0">
            <ActionBtn title="Editar" onClick={() => onEdit(branch)} hoverColor="terra">
              <IconEdit />
            </ActionBtn>
            <ActionBtn
              title={active ? 'Desactivar' : 'Activar'}
              onClick={() => onToggle(branch)}
              disabled={isToggling}
              hoverColor={active ? 'amber' : 'green'}
            >
              {active ? <IconPause /> : <IconPlay />}
            </ActionBtn>
            <ActionBtn title="Eliminar" onClick={() => onDelete(branch)} hoverColor="red">
              <IconTrash />
            </ActionBtn>
          </div>
        </div>

        {/* Details — dimmed when inactive */}
        {(branch.address || branch.phone) && (
          <div
            className={cn(
              'space-y-1.5 border-t pt-3 transition-opacity',
              active ? 'border-border/60' : 'border-border/40 opacity-45',
            )}
          >
            {branch.address && (
              <div className="flex items-start gap-2 text-[13px] text-espresso-mid/55 leading-snug">
                <IconMapPin />
                <span>{branch.address}</span>
              </div>
            )}
            {branch.phone && (
              <div className="flex items-center gap-2 text-[13px] text-espresso-mid/55">
                <IconPhone />
                <span>{branch.phone}</span>
              </div>
            )}
          </div>
        )}

        {/* Footer actions */}
        <div
          className={cn(
            'flex gap-2 border-t pt-3 mt-1',
            active ? 'border-border/60' : 'border-border/40',
          )}
        >
          <FooterBtn onClick={() => onOpenTables(branch)}>
            <IconTablesSmall />
            <span>Mesas</span>
          </FooterBtn>
          <FooterBtn onClick={() => onOpenCategories(branch)}>
            <IconCategoriesSmall />
            <span>Categorías</span>
          </FooterBtn>
          <FooterBtn onClick={() => onOpenMenu(branch)}>
            <IconMenuSmall />
            <span>Menú</span>
          </FooterBtn>
          <FooterBtn onClick={() => onOpenSchedule(branch)}>
            <IconClockSmall />
            <span>Horarios</span>
          </FooterBtn>
        </div>
      </div>
    </div>
  )
}

// ── Action button ──────────────────────────────────────────────────────────

function ActionBtn({
  children,
  hoverColor,
  disabled,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  hoverColor: 'terra' | 'amber' | 'green' | 'red'
}) {
  const hover = {
    terra: 'hover:text-terra hover:bg-terra/[0.08]',
    amber: 'hover:text-amber-600 hover:bg-amber-50',
    green: 'hover:text-green-600 hover:bg-green-50',
    red: 'hover:text-destructive hover:bg-destructive/[0.08]',
  }[hoverColor]

  return (
    <button
      {...props}
      disabled={disabled}
      className={cn(
        'p-[7px] rounded-md text-espresso-mid/40 transition-colors',
        'disabled:opacity-40 disabled:pointer-events-none',
        hover,
      )}
    >
      {children}
    </button>
  )
}

// ── Icons ──────────────────────────────────────────────────────────────────

function IconEdit() {
  return (
    <svg
      width="14"
      height="14"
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
      width="14"
      height="14"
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
      width="14"
      height="14"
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
      width="14"
      height="14"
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

function IconMapPin() {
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
      className="shrink-0 mt-px"
    >
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  )
}

function FooterBtn({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-1.5 flex-1 justify-center py-1.5 rounded-lg text-[12px] text-espresso-mid/50 hover:text-terra hover:bg-terra/[0.05] transition-colors group"
    >
      {children}
    </button>
  )
}

function IconTablesSmall() {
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
      className="shrink-0"
    >
      <rect x="3" y="3" width="7" height="7" />
      <rect x="14" y="3" width="7" height="7" />
      <rect x="14" y="14" width="7" height="7" />
      <rect x="3" y="14" width="7" height="7" />
    </svg>
  )
}

function IconCategoriesSmall() {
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
      className="shrink-0"
    >
      <path d="M4 6h16M4 12h10M4 18h6" />
    </svg>
  )
}

function IconMenuSmall() {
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
      className="shrink-0"
    >
      <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
      <rect x="9" y="3" width="6" height="4" rx="2" />
      <path d="M9 12h6M9 16h4" />
    </svg>
  )
}

function IconClockSmall() {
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
      className="shrink-0"
    >
      <circle cx="12" cy="12" r="9" />
      <polyline points="12 7 12 12 15.5 14" />
    </svg>
  )
}

function IconPhone() {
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
      className="shrink-0"
    >
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.62 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 8.91a16 16 0 0 0 5.45 5.45l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  )
}
