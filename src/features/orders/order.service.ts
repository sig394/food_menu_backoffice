import { apiClient } from '@/lib/api/client'
import { ORDERS_ENDPOINTS } from '@/lib/api/endpoints'
import { handleApiError } from '@/lib/api/errors'
import type { ApiResponse } from '@/types'
import type { Order, OrderStatus } from './types'

// The API only echoes back the minimal set of fields it touched — not the full order.
export interface OrderStatusUpdateResult {
  id: string
  status: OrderStatus
  orderNumber: number
}

export const orderService = {
  async list(branchId: string): Promise<Order[]> {
    try {
      const { data } = await apiClient.get<ApiResponse<{ orders: Order[] }>>(
        ORDERS_ENDPOINTS.LIST(branchId),
      )
      return data.data.orders
    } catch (error) {
      throw handleApiError(error)
    }
  },

  async updateStatus(
    branchId: string,
    orderId: string,
    status: OrderStatus,
  ): Promise<OrderStatusUpdateResult> {
    try {
      const { data } = await apiClient.patch<ApiResponse<OrderStatusUpdateResult>>(
        ORDERS_ENDPOINTS.UPDATE_STATUS(branchId, orderId),
        { status },
      )
      return data.data
    } catch (error) {
      throw handleApiError(error)
    }
  },
}
