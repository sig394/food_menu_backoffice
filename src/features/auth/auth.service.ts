import { apiClient } from '@/lib/api/client'
import { AUTH_ENDPOINTS } from '@/lib/api/endpoints'
import { handleApiError } from '@/lib/api/errors'
import type { ApiResponse } from '@/types'
import type { LoginData, SelectBranchData } from '@/types/auth'

export interface LoginCredentials {
  email: string
  password: string
}

export interface SelectBranchPayload {
  token: string
  branchId: string
}

export const authService = {
  async login(credentials: LoginCredentials): Promise<LoginData> {
    try {
      const response = await apiClient.post<ApiResponse<LoginData>>(
        AUTH_ENDPOINTS.LOGIN,
        credentials,
      )
      console.log('[authService.login] baseURL:', apiClient.defaults.baseURL)
      console.log('[authService.login] status:', response.status)
      console.log('[authService.login] raw body:', JSON.stringify(response.data))
      return response.data.data
    } catch (error) {
      console.error('[authService.login] request failed:', error)
      throw handleApiError(error)
    }
  },

  async selectBranch(payload: SelectBranchPayload): Promise<SelectBranchData> {
    try {
      const { data } = await apiClient.post<ApiResponse<SelectBranchData>>(
        AUTH_ENDPOINTS.SELECT_BRANCH,
        payload,
      )
      return data.data
    } catch (error) {
      throw handleApiError(error)
    }
  },
}
