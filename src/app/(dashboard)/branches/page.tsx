'use client'

import { useState, useEffect, useCallback } from 'react'
import { useAuthStore } from '@/store'
import { branchService } from '@/features/branches/branch.service'
import { ApiError } from '@/lib/api/errors'
import { BranchCard } from '@/components/dashboard/branches/BranchCard'
import { BranchFormModal } from '@/components/dashboard/branches/BranchFormModal'
import { DeleteBranchDialog } from '@/components/dashboard/branches/DeleteBranchDialog'
import { TablesModal } from '@/components/dashboard/branches/tables/TablesModal'
import { CategoriesModal } from '@/components/dashboard/branches/categories/CategoriesModal'
import { MenuModal } from '@/components/dashboard/branches/menu/MenuModal'
import { ScheduleModal } from '@/components/dashboard/branches/schedule/ScheduleModal'
import { Skeleton } from '@/components/ui/skeleton/Skeleton'
import type { Branch, CreateBranchDto, UpdateBranchDto } from '@/features/branches/types'

export default function BranchesPage() {
  const accessToken = useAuthStore((s) => s.accessToken)

  const [branches, setBranches] = useState<Branch[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [togglingId, setTogglingId] = useState<string | null>(null)

  const [formModal, setFormModal] = useState<{ open: boolean; branch: Branch | null }>({
    open: false,
    branch: null,
  })
  const [isSaving, setIsSaving] = useState(false)

  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; branch: Branch | null }>({
    open: false,
    branch: null,
  })
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const [tablesModal, setTablesModal] = useState<{ open: boolean; branch: Branch | null }>({
    open: false,
    branch: null,
  })
  const [categoriesModal, setCategoriesModal] = useState<{ open: boolean; branch: Branch | null }>({
    open: false,
    branch: null,
  })
  const [menuModal, setMenuModal] = useState<{ open: boolean; branch: Branch | null }>({
    open: false,
    branch: null,
  })
  const [scheduleModal, setScheduleModal] = useState<{ open: boolean; branch: Branch | null }>({
    open: false,
    branch: null,
  })

  const load = useCallback(async () => {
    setLoading(true)
    setLoadError(null)
    try {
      const data = await branchService.list()
      setBranches(data)
    } catch (err) {
      const apiErr = err instanceof ApiError ? err : null
      if (apiErr?.statusCode === 401) {
        setLoadError('Tu sesión expiró. Vas a ser redirigido al login…')
      } else {
        setLoadError(
          'No se pudieron cargar las sucursales. Verificá tu conexión e intentá de nuevo.',
        )
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (accessToken) load()
  }, [accessToken, load])

  const openCreate = () => setFormModal({ open: true, branch: null })
  const openEdit = (branch: Branch) => setFormModal({ open: true, branch })
  const closeForm = () => setFormModal({ open: false, branch: null })

  const handleSave = async (dto: CreateBranchDto | UpdateBranchDto) => {
    setIsSaving(true)
    try {
      if (formModal.branch) {
        const updated = await branchService.update(formModal.branch.id, dto as UpdateBranchDto)
        setBranches((prev) => prev.map((b) => (b.id === updated.id ? updated : b)))
      } else {
        const created = await branchService.create(dto as CreateBranchDto)
        setBranches((prev) => [...prev, created])
      }
      closeForm()
    } finally {
      setIsSaving(false)
    }
  }

  const handleToggle = async (branch: Branch) => {
    setTogglingId(branch.id)
    try {
      const updated = await branchService.update(branch.id, { isActive: !branch.isActive })
      setBranches((prev) => prev.map((b) => (b.id === updated.id ? updated : b)))
    } finally {
      setTogglingId(null)
    }
  }

  const openDelete = (branch: Branch) => {
    setDeleteError(null)
    setDeleteDialog({ open: true, branch })
  }
  const closeDelete = () => setDeleteDialog({ open: false, branch: null })

  const handleDelete = async () => {
    if (!deleteDialog.branch) return
    setIsDeleting(true)
    setDeleteError(null)
    try {
      await branchService.remove(deleteDialog.branch.id)
      setBranches((prev) => prev.filter((b) => b.id !== deleteDialog.branch!.id))
      closeDelete()
    } catch (error) {
      if (error instanceof ApiError && error.statusCode === 409) {
        setDeleteError(
          'Esta sucursal tiene órdenes activas. Cerrá las órdenes antes de eliminarla.',
        )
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
            Sucursales
          </h1>
          <p className="text-sm text-espresso-mid/55 mt-1">
            Administrá las sucursales de tu restaurante
          </p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 h-9 px-4 text-sm rounded-lg bg-terra text-white hover:bg-terra/90 transition-colors font-medium shrink-0"
        >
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
          Nueva sucursal
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <BranchesSkeletons />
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
      ) : branches.length === 0 ? (
        <EmptyState onAdd={openCreate} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
          {branches.map((branch) => (
            <BranchCard
              key={branch.id}
              branch={branch}
              onEdit={openEdit}
              onToggle={handleToggle}
              onDelete={openDelete}
              onOpenTables={(b) => setTablesModal({ open: true, branch: b })}
              onOpenCategories={(b) => setCategoriesModal({ open: true, branch: b })}
              onOpenMenu={(b) => setMenuModal({ open: true, branch: b })}
              onOpenSchedule={(b) => setScheduleModal({ open: true, branch: b })}
              isToggling={togglingId === branch.id}
            />
          ))}
        </div>
      )}

      <BranchFormModal
        isOpen={formModal.open}
        onClose={closeForm}
        branch={formModal.branch}
        onSave={handleSave}
        isSaving={isSaving}
      />

      <DeleteBranchDialog
        isOpen={deleteDialog.open}
        onClose={closeDelete}
        branch={deleteDialog.branch}
        onConfirm={handleDelete}
        isDeleting={isDeleting}
        error={deleteError}
      />

      <TablesModal
        isOpen={tablesModal.open}
        onClose={() => setTablesModal({ open: false, branch: null })}
        branch={tablesModal.branch}
      />

      <CategoriesModal
        isOpen={categoriesModal.open}
        onClose={() => setCategoriesModal({ open: false, branch: null })}
        branch={categoriesModal.branch}
      />

      <MenuModal
        isOpen={menuModal.open}
        onClose={() => setMenuModal({ open: false, branch: null })}
        branch={menuModal.branch}
      />

      <ScheduleModal
        isOpen={scheduleModal.open}
        onClose={() => setScheduleModal({ open: false, branch: null })}
        branch={scheduleModal.branch}
      />
    </div>
  )
}

// ── Skeletons ──────────────────────────────────────────────────────────────

function BranchesSkeletons() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="bg-card-bg rounded-xl border border-border overflow-hidden">
          <div className="h-[3px] w-full bg-espresso-mid/10" />
          <div className="p-5 space-y-3">
            <Skeleton variant="text" width="60%" height={18} />
            <Skeleton variant="rectangular" width={72} height={20} className="rounded-full" />
            <div className="pt-2 space-y-2 border-t border-border/60">
              <Skeleton variant="text" width="80%" height={14} />
              <Skeleton variant="text" width="45%" height={14} />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

// ── Empty state ────────────────────────────────────────────────────────────

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-14 h-14 rounded-2xl bg-terra/10 flex items-center justify-center mb-4">
        <svg
          width="26"
          height="26"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-terra"
        >
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
      </div>
      <h3 className="font-semibold text-[15px] text-espresso mb-1">Sin sucursales</h3>
      <p className="text-sm text-espresso-mid/55 mb-5">Creá tu primera sucursal para empezar</p>
      <button
        onClick={onAdd}
        className="flex items-center gap-2 h-9 px-4 text-sm rounded-lg bg-terra text-white hover:bg-terra/90 transition-colors font-medium"
      >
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
        Nueva sucursal
      </button>
    </div>
  )
}
