'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { BranchSelector } from './BranchSelector'
import { useAuthStore } from '@/store'
import { selectBranchAction } from '@/features/auth/auth.actions'
import type { Branch } from '@/types/auth'

export function SelectBranchForm() {
  const router = useRouter()
  const pendingAuth = useAuthStore((s) => s.pendingAuth)
  const setSession = useAuthStore((s) => s.setSession)
  const clearPendingAuth = useAuthStore((s) => s.clearPendingAuth)

  const [formError, setFormError] = useState<string | null>(null)
  const [selectedBranchId, setSelectedBranchId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (!pendingAuth) {
      router.replace('/login')
    }
  }, [pendingAuth, router])

  if (!pendingAuth) return null

  const onSelectBranch = async (branch: Branch) => {
    setSelectedBranchId(branch.id)
    setIsLoading(true)
    setFormError(null)

    const result = await selectBranchAction(
      { token: pendingAuth.preAuthToken, branchId: branch.id },
      branch,
    )

    setIsLoading(false)

    if (!result.ok) {
      setFormError(result.error)
      setSelectedBranchId(null)
      return
    }

    setSession(result.user, result.branch, result.accessToken)
    clearPendingAuth()
    router.push('/home')
  }

  return (
    <div className="w-full md:basis-[45%] flex items-center justify-center bg-warm-white px-6 py-10 md:px-[72px]">
      <div className="w-full max-w-[370px]">
        <div className="flex items-center gap-2.5 mb-6">
          <div className="w-6 h-0.5 bg-terra rounded-full" />
          <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-terra">
            Acceso seguro
          </span>
        </div>

        <h1 className="font-display text-[52px] font-normal text-foreground leading-none mb-2">
          Tu sucursal
        </h1>
        <p className="text-sm font-light text-foreground/60 tracking-[0.01em] mb-8">
          Seleccioná desde dónde vas a operar
        </p>
        <div className="w-9 h-px bg-border mb-8" />

        <div className="space-y-5">
          <BranchSelector
            branches={pendingAuth.branches}
            onSelect={onSelectBranch}
            isLoading={isLoading}
            selectedId={selectedBranchId}
          />

          {formError && (
            <p className="text-sm text-destructive bg-destructive/[0.08] border border-destructive/20 rounded-md px-3 py-2">
              {formError}
            </p>
          )}

          <button
            type="button"
            onClick={() => router.replace('/login')}
            className="text-[13px] text-foreground/50 hover:text-terra transition-colors"
          >
            ← Volver al login
          </button>
        </div>
      </div>
    </div>
  )
}
