import { apiClient } from '@/lib/api/client'
import { CATEGORIES_ENDPOINTS } from '@/lib/api/endpoints'
import { handleApiError } from '@/lib/api/errors'
import type { ApiResponse } from '@/types'
import type { Category, CreateCategoryDto, UpdateCategoryDto } from './types'

export const categoryService = {
  async list(): Promise<Category[]> {
    try {
      const { data } = await apiClient.get<ApiResponse<{ categories: Category[] }>>(
        CATEGORIES_ENDPOINTS.LIST,
      )
      return data.data.categories
    } catch (error) {
      throw handleApiError(error)
    }
  },

  async create(dto: CreateCategoryDto): Promise<Category> {
    try {
      const form = new FormData()
      form.append('name', dto.name)
      if (dto.position !== undefined) form.append('position', String(dto.position))
      if (dto.image) form.append('image', dto.image)

      const { data } = await apiClient.post<ApiResponse<{ category: Category }>>(
        CATEGORIES_ENDPOINTS.CREATE,
        form,
      )
      return data.data.category
    } catch (error) {
      throw handleApiError(error)
    }
  },

  async update(categoryId: string, dto: UpdateCategoryDto): Promise<Category> {
    try {
      const form = new FormData()
      if (dto.name !== undefined) form.append('name', dto.name)
      if (dto.position !== undefined) form.append('position', String(dto.position))
      if (dto.isAvailable !== undefined) form.append('isAvailable', String(dto.isAvailable))
      if (dto.image) form.append('image', dto.image)

      const { data } = await apiClient.put<ApiResponse<{ category: Category }>>(
        CATEGORIES_ENDPOINTS.UPDATE(categoryId),
        form,
      )
      return data.data.category
    } catch (error) {
      throw handleApiError(error)
    }
  },

  async remove(categoryId: string): Promise<void> {
    try {
      await apiClient.delete(CATEGORIES_ENDPOINTS.DELETE(categoryId))
    } catch (error) {
      throw handleApiError(error)
    }
  },
}
