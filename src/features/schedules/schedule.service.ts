import { apiClient } from '@/lib/api/client'
import { SCHEDULES_ENDPOINTS } from '@/lib/api/endpoints'
import { handleApiError } from '@/lib/api/errors'
import type { ApiResponse } from '@/types'
import type { BranchSchedule } from './types'

export const scheduleService = {
  async list(branchId: string): Promise<BranchSchedule[]> {
    try {
      const { data } = await apiClient.get<ApiResponse<{ schedules: BranchSchedule[] }>>(
        SCHEDULES_ENDPOINTS.LIST(branchId),
      )
      return data.data.schedules
    } catch (error) {
      throw handleApiError(error)
    }
  },

  async replace(branchId: string, schedules: BranchSchedule[]): Promise<BranchSchedule[]> {
    try {
      const { data } = await apiClient.put<ApiResponse<{ schedules: BranchSchedule[] }>>(
        SCHEDULES_ENDPOINTS.UPDATE(branchId),
        { schedules },
      )
      return data.data.schedules
    } catch (error) {
      throw handleApiError(error)
    }
  },
}
