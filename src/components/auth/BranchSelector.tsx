'use client'

import { Building2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Branch } from '@/types/auth'

interface BranchSelectorProps {
  branches: Branch[]
  onSelect: (branch: Branch) => Promise<void>
  isLoading: boolean
  selectedId: string | null
}

export function BranchSelector({ branches, onSelect, isLoading, selectedId }: BranchSelectorProps) {
  return (
    <div className="space-y-3">
      {branches.map((branch) => {
        const isSelected = selectedId === branch.id
        const isThisLoading = isLoading && isSelected

        return (
          <button
            key={branch.id}
            type="button"
            disabled={isLoading}
            onClick={() => onSelect(branch)}
            className={cn(
              'w-full flex items-center gap-4 px-4 py-3.5 rounded-md border text-left',
              'transition-all duration-200',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              'disabled:opacity-60 disabled:cursor-not-allowed',
              isSelected
                ? 'border-terra bg-terra/5'
                : 'border-border bg-card hover:border-terra/50 hover:bg-terra/[0.03]',
            )}
          >
            <div
              className={cn(
                'flex items-center justify-center w-9 h-9 rounded-md shrink-0',
                isSelected ? 'bg-terra/12 text-terra' : 'bg-muted text-muted-foreground',
              )}
            >
              {isThisLoading ? (
                <div className="w-4 h-4 rounded-full border-2 border-terra/30 border-t-terra animate-spin" />
              ) : (
                <Building2 className="w-4 h-4" />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <p
                className={cn(
                  'text-sm font-medium truncate',
                  isSelected ? 'text-terra' : 'text-foreground',
                )}
              >
                {branch.name}
              </p>
              <p className="text-[10.5px] font-semibold tracking-[0.1em] uppercase text-foreground/40 mt-0.5">
                {branch.role}
              </p>
            </div>
          </button>
        )
      })}
    </div>
  )
}
