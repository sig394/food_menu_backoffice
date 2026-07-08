export interface BranchMenuProduct {
  id: string
  productId: string
  product: {
    id: string
    name: string
    description: string | null
    price: number
    imageUrl: string | null
  }
  position: number
  isActive: boolean
}

export interface BranchMenuItem {
  id: string
  categoryId: string
  category: {
    id: string
    name: string
    imageUrl: string | null
  }
  position: number
  isActive: boolean
  products: BranchMenuProduct[]
}

export interface AssignCategoryDto {
  categoryId: string
  position?: number
}

export interface UpdateMenuItemDto {
  position?: number
  isActive?: boolean
}

export interface AssignProductDto {
  branchMenuItemId: string
  productId: string
  position?: number
}

export interface UpdateMenuProductDto {
  position?: number
  isActive?: boolean
}
