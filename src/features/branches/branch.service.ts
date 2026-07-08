import { apiClient } from '@/lib/api/client'
import { BRANCHES_ENDPOINTS } from '@/lib/api/endpoints'
import { handleApiError } from '@/lib/api/errors'
import type { ApiResponse } from '@/types'
import type { Branch, CreateBranchDto, UpdateBranchDto } from './types'

export const branchService = {
  async list(): Promise<Branch[]> {
    try {
      const { data } = await apiClient.get<ApiResponse<{ branches: Branch[] }>>(
        BRANCHES_ENDPOINTS.LIST,
      )
      return data.data.branches
    } catch (error) {
      throw handleApiError(error)
    }
  },

  async create(dto: CreateBranchDto): Promise<Branch> {
    try {
      const { data } = await apiClient.post<ApiResponse<{ branch: Branch }>>(
        BRANCHES_ENDPOINTS.CREATE,
        dto,
      )
      return data.data.branch
    } catch (error) {
      throw handleApiError(error)
    }
  },

  async update(branchId: string, dto: UpdateBranchDto): Promise<Branch> {
    try {
      const { data } = await apiClient.patch<ApiResponse<{ branch: Branch }>>(
        BRANCHES_ENDPOINTS.UPDATE(branchId),
        dto,
      )
      return data.data.branch
    } catch (error) {
      throw handleApiError(error)
    }
  },

  async remove(branchId: string): Promise<void> {
    try {
      await apiClient.delete(BRANCHES_ENDPOINTS.DELETE(branchId))
    } catch (error) {
      throw handleApiError(error)
    }
  },
}
