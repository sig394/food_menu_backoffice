import { apiClient } from '@/lib/api/client'
import { PROMOTIONS_ENDPOINTS } from '@/lib/api/endpoints'
import { handleApiError } from '@/lib/api/errors'
import type { ApiResponse } from '@/types'
import type { Promotion, UpsertPromotionDto } from './types'

export const promotionService = {
  async upsert(productId: string, dto: UpsertPromotionDto): Promise<Promotion> {
    try {
      const { data } = await apiClient.put<ApiResponse<{ promotion: Promotion }>>(
        PROMOTIONS_ENDPOINTS.UPSERT(productId),
        dto,
      )
      return data.data.promotion
    } catch (error) {
      throw handleApiError(error)
    }
  },

  async remove(productId: string): Promise<void> {
    try {
      await apiClient.delete(PROMOTIONS_ENDPOINTS.DELETE(productId))
    } catch (error) {
      throw handleApiError(error)
    }
  },
}
