'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils/cn'

export interface DisplayProduct {
  id: string
  name: string
  description: string | null
  isAvailable: boolean
  price: string
  originalPrice: string | null
}

export interface DisplayCategory {
  id: string
  name: string
  products: DisplayProduct[]
}

interface MenuBranch {
  id: string
  name: string
}

interface MenuExplorerProps {
  branches: MenuBranch[]
  categoriesByBranch: DisplayCategory[][]
}

export function MenuExplorer({ branches, categoriesByBranch }: MenuExplorerProps) {
  const [branchIndex, setBranchIndex] = useState(0)
  const [categoryId, setCategoryId] = useState(categoriesByBranch[0]?.[0]?.id)

  const activeCategories = categoriesByBranch[branchIndex] ?? []
  const activeCategory = activeCategories.find((c) => c.id === categoryId) ?? activeCategories[0]

  function selectBranch(index: number) {
    setBranchIndex(index)
    setCategoryId(categoriesByBranch[index]?.[0]?.id)
  }

  if (activeCategories.length === 0) {
    return <p className="text-center text-espresso-mid/50 text-sm">Menú próximamente.</p>
  }

  return (
    <div>
      {branches.length > 1 && (
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {branches.map((branch, i) => (
            <button
              key={branch.id}
              type="button"
              onClick={() => selectBranch(i)}
              className={cn(
                'text-xs font-medium uppercase tracking-wide px-4 py-1.5 rounded-full transition-colors',
                i === branchIndex
                  ? 'bg-terra text-cream'
                  : 'bg-terra/[0.08] text-espresso-mid/60 hover:text-espresso-mid',
              )}
            >
              {branch.name}
            </button>
          ))}
        </div>
      )}

      <div className="flex flex-wrap justify-center gap-x-8 gap-y-3 border-b border-border pb-px mb-10">
        {activeCategories.map((category) => (
          <button
            key={category.id}
            type="button"
            onClick={() => setCategoryId(category.id)}
            className={cn(
              'font-display text-lg pb-3 border-b-2 -mb-px transition-colors',
              category.id === activeCategory?.id
                ? 'border-terra text-terra'
                : 'border-transparent text-espresso-mid/50 hover:text-espresso-mid',
            )}
          >
            {category.name}
          </button>
        ))}
      </div>

      <div className="max-w-2xl mx-auto space-y-6">
        {activeCategory?.products.map((product) => (
          <div key={product.id} className={cn(!product.isAvailable && 'opacity-50')}>
            <div className="flex items-baseline gap-3">
              <span className="font-display text-xl text-espresso shrink-0">{product.name}</span>
              <span className="flex-1 border-b border-dotted border-espresso-mid/25 translate-y-[-5px]" />
              <span className="shrink-0 flex items-baseline gap-2">
                {product.originalPrice && (
                  <span className="text-sm text-espresso-mid/40 line-through">
                    {product.originalPrice}
                  </span>
                )}
                <span className="font-display text-xl text-terra">{product.price}</span>
              </span>
            </div>
            {product.description && (
              <p className="text-base text-espresso-mid/60 mt-1">{product.description}</p>
            )}
            {!product.isAvailable && (
              <span className="inline-block mt-1 text-[10px] font-medium uppercase tracking-wide text-espresso-mid/45">
                No disponible
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
