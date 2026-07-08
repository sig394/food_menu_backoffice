import type { Promotion } from '../promotions/types'

export interface Product {
  id: string
  categoryId: string
  name: string
  description: string | null
  price: number
  imageUrl: string | null
  thumbnailUrl: string | null
  position: number
  isAvailable: boolean
  tags: string[]
  createdAt: string
  promotion: Promotion | null
}

export interface ProductMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface ProductListResult {
  products: Product[]
  meta: ProductMeta
}

export interface CreateProductDto {
  name: string
  categoryId: string
  price: number
  description?: string
  image?: File
  isAvailable?: boolean
  tags?: string[]
}

export interface UpdateProductDto {
  name?: string
  categoryId?: string
  price?: number
  description?: string
  image?: File
  isAvailable?: boolean
  tags?: string[]
}
