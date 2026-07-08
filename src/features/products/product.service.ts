import { apiClient } from '@/lib/api/client'
import { PRODUCTS_ENDPOINTS } from '@/lib/api/endpoints'
import { handleApiError } from '@/lib/api/errors'
import type { ApiResponse } from '@/types'
import type {
  Product,
  ProductListResult,
  CreateProductDto,
  UpdateProductDto,
  ProductMeta,
} from './types'

interface ListParams {
  categoryId?: string
  page?: number
  limit?: number
}

interface ProductListApiResponse {
  data: Product[]
  meta: ProductMeta
}

export const productService = {
  async list(params?: ListParams): Promise<ProductListResult> {
    try {
      const { data } = await apiClient.get<ProductListApiResponse>(PRODUCTS_ENDPOINTS.LIST, {
        params,
      })
      return {
        products: Array.isArray(data.data) ? data.data : [],
        meta: data.meta ?? { page: 1, limit: 20, total: 0, totalPages: 0 },
      }
    } catch (error) {
      throw handleApiError(error)
    }
  },

  async create(dto: CreateProductDto): Promise<Product> {
    try {
      const form = new FormData()
      form.append('name', dto.name)
      form.append('categoryId', dto.categoryId)
      form.append('price', String(dto.price))
      if (dto.description) form.append('description', dto.description)
      if (dto.image) form.append('image', dto.image)
      if (dto.isAvailable !== undefined) form.append('isAvailable', String(dto.isAvailable))
      if (dto.tags?.length) form.append('tags', JSON.stringify(dto.tags))

      const { data } = await apiClient.post<ApiResponse<{ product: Product }>>(
        PRODUCTS_ENDPOINTS.CREATE,
        form,
      )
      return data.data.product
    } catch (error) {
      throw handleApiError(error)
    }
  },

  async update(productId: string, dto: UpdateProductDto): Promise<Product> {
    try {
      const form = new FormData()
      if (dto.name !== undefined) form.append('name', dto.name)
      if (dto.categoryId !== undefined) form.append('categoryId', dto.categoryId)
      if (dto.price !== undefined) form.append('price', String(dto.price))
      if (dto.description !== undefined) form.append('description', dto.description)
      if (dto.image) form.append('image', dto.image)
      if (dto.isAvailable !== undefined) form.append('isAvailable', String(dto.isAvailable))
      if (dto.tags !== undefined) form.append('tags', JSON.stringify(dto.tags))

      const { data } = await apiClient.put<ApiResponse<{ product: Product }>>(
        PRODUCTS_ENDPOINTS.UPDATE(productId),
        form,
      )
      return data.data.product
    } catch (error) {
      throw handleApiError(error)
    }
  },

  async remove(productId: string): Promise<void> {
    try {
      await apiClient.delete(PRODUCTS_ENDPOINTS.DELETE(productId))
    } catch (error) {
      throw handleApiError(error)
    }
  },
}
