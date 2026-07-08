import { apiClient } from '@/lib/api/client'
import { STATS_ENDPOINTS } from '@/lib/api/endpoints'
import { handleApiError } from '@/lib/api/errors'
import type { ApiResponse } from '@/types'
import type { BranchStats } from './types'

export const statsService = {
  async get(branchId: string): Promise<BranchStats> {
    try {
      const { data } = await apiClient.get<ApiResponse<BranchStats>>(STATS_ENDPOINTS.GET(branchId))
      return data.data
    } catch (error) {
      throw handleApiError(error)
    }
  },
}
