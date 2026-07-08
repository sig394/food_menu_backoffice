'use client'

import { useEffect, useState, useCallback } from 'react'
import { Modal } from '@/components/ui/modal/Modal'
import { Skeleton } from '@/components/ui/skeleton/Skeleton'
import { scheduleService } from '@/features/schedules/schedule.service'
import { cn } from '@/lib/utils'
import type { Branch } from '@/features/branches/types'
import type { BranchSchedule } from '@/features/schedules/types'

interface ScheduleModalProps {
  isOpen: boolean
  onClose: () => void
  branch: Branch | null
}

// Displayed Monday-first; dayOfWeek follows the DB convention (0 = Sunday).
const DAYS: { dayOfWeek: number; label: string }[] = [
  { dayOfWeek: 1, label: 'Lunes' },
  { dayOfWeek: 2, label: 'Martes' },
  { dayOfWeek: 3, label: 'Miércoles' },
  { dayOfWeek: 4, label: 'Jueves' },
  { dayOfWeek: 5, label: 'Viernes' },
  { dayOfWeek: 6, label: 'Sábado' },
  { dayOfWeek: 0, label: 'Domingo' },
]

const DEFAULT_OPENS_AT = '09:00'
const DEFAULT_CLOSES_AT = '22:00'

function buildFullWeek(existing: BranchSchedule[]): BranchSchedule[] {
  return DAYS.map(({ dayOfWeek }) => {
    const found = existing.find((s) => s.dayOfWeek === dayOfWeek)
    return (
      found ?? {
        dayOfWeek,
        opensAt: DEFAULT_OPENS_AT,
        closesAt: DEFAULT_CLOSES_AT,
        isClosed: false,
      }
    )
  })
}

export function ScheduleModal({ isOpen, onClose, branch }: ScheduleModalProps) {
  const [schedules, setSchedules] = useState<BranchSchedule[]>([])
  const [loading, setLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  const load = useCallback(async () => {
    if (!branch) return
    setLoading(true)
    setSaveError(null)
    try {
      const data = await scheduleService.list(branch.id)
      setSchedules(buildFullWeek(data))
    } finally {
      setLoading(false)
    }
  }, [branch])

  useEffect(() => {
    if (isOpen && branch) load()
  }, [isOpen, branch, load])

  useEffect(() => {
    if (!isOpen) {
      setSchedules([])
      setSaveError(null)
      setSaved(false)
    }
  }, [isOpen])

  const updateDay = (dayOfWeek: number, patch: Partial<BranchSchedule>) => {
    setSchedules((prev) => prev.map((s) => (s.dayOfWeek === dayOfWeek ? { ...s, ...patch } : s)))
  }

  const handleSave = async () => {
    if (!branch) return
    setIsSaving(true)
    setSaveError(null)
    setSaved(false)
    try {
      const updated = await scheduleService.replace(branch.id, schedules)
      setSchedules(buildFullWeek(updated))
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch {
      setSaveError('No se pudo guardar el horario. Intentá de nuevo.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Horarios — ${branch?.name ?? ''}`}
      size="lg"
      closeOnOverlayClick={!isSaving}
    >
      <div className="flex flex-col gap-4">
        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 7 }).map((_, i) => (
              <Skeleton key={i} variant="rectangular" height={48} className="w-full rounded-lg" />
            ))}
          </div>
        ) : (
          <div className="divide-y divide-border/60">
            {DAYS.map(({ dayOfWeek, label }) => {
              const day = schedules.find((s) => s.dayOfWeek === dayOfWeek)
              if (!day) return null
              return (
                <div key={dayOfWeek} className="flex items-center gap-3 py-3">
                  <span className="w-24 shrink-0 text-sm font-medium text-espresso">{label}</span>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={!day.isClosed}
                    onClick={() => updateDay(dayOfWeek, { isClosed: !day.isClosed })}
                    className={cn(
                      'relative inline-flex h-5 w-9 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200',
                      !day.isClosed ? 'bg-terra' : 'bg-espresso-mid/20',
                    )}
                  >
                    <span
                      className={cn(
                        'inline-block h-4 w-4 rounded-full bg-white shadow-sm transform transition-transform duration-200',
                        !day.isClosed ? 'translate-x-4' : 'translate-x-0',
                      )}
                    />
                  </button>

                  {day.isClosed ? (
                    <span className="text-xs text-espresso-mid/45">Cerrado</span>
                  ) : (
                    <div className="flex items-center gap-2 flex-1">
                      <input
                        type="time"
                        value={day.opensAt}
                        onChange={(e) => updateDay(dayOfWeek, { opensAt: e.target.value })}
                        className="h-8 px-2 text-sm rounded-md border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-terra/30 focus:border-terra/50"
                      />
                      <span className="text-xs text-espresso-mid/40">a</span>
                      <input
                        type="time"
                        value={day.closesAt}
                        onChange={(e) => updateDay(dayOfWeek, { closesAt: e.target.value })}
                        className="h-8 px-2 text-sm rounded-md border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-terra/30 focus:border-terra/50"
                      />
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {saveError && <p className="text-sm text-destructive">{saveError}</p>}

        <div className="flex items-center justify-end gap-3 pt-1">
          {saved && <span className="text-sm text-olive font-medium">Guardado ✓</span>}
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="h-9 px-4 text-sm rounded-md border border-border text-espresso-mid/70 hover:bg-espresso-mid/[0.06] transition-colors disabled:opacity-50"
          >
            Cerrar
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving || loading}
            className="h-9 px-4 text-sm rounded-md bg-terra text-white hover:bg-terra/90 transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {isSaving ? 'Guardando…' : 'Guardar horarios'}
          </button>
        </div>
      </div>
    </Modal>
  )
}
