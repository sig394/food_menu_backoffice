import { apiClient } from '@/lib/api/client'
import { TABLES_ENDPOINTS } from '@/lib/api/endpoints'
import { handleApiError } from '@/lib/api/errors'
import type { ApiResponse } from '@/types'
import type { Table, CreateTableDto, UpdateTableDto } from './types'

export const tableService = {
  async list(branchId: string): Promise<Table[]> {
    try {
      const { data } = await apiClient.get<{
        data?: Table[] | { tables?: Table[] | { tables: Table[] } }
      }>(`${TABLES_ENDPOINTS.LIST(branchId)}?includeQrData=true`)

      const payload = data.data
      let tablesSource: Table[]
      if (Array.isArray(payload)) {
        tablesSource = payload
      } else if (Array.isArray(payload?.tables)) {
        tablesSource = payload.tables
      } else {
        tablesSource = payload?.tables?.tables ?? []
      }

      return tablesSource.map((table: Table) => ({
        ...table,
        ...(table.qrUrl && { qrUrl: `${process.env.NEXT_PUBLIC_PWA_URL}${table.qrUrl}` }),
      }))
    } catch (error) {
      throw handleApiError(error)
    }
  },

  async create(branchId: string, dto: CreateTableDto): Promise<Table> {
    try {
      const { data } = await apiClient.post<ApiResponse<{ table: Table }>>(
        TABLES_ENDPOINTS.CREATE(branchId),
        dto,
      )
      const table = data.data.table
      if (table.qrUrl) {
        table.qrUrl = `${process.env.NEXT_PUBLIC_PWA_URL}${table.qrUrl}`
      }
      return table
    } catch (error) {
      throw handleApiError(error)
    }
  },

  async update(tableId: string, dto: UpdateTableDto): Promise<Table> {
    try {
      const { data } = await apiClient.patch<ApiResponse<{ table: Table }>>(
        TABLES_ENDPOINTS.UPDATE(tableId),
        dto,
      )
      const table = data.data.table
      if (table.qrUrl) {
        table.qrUrl = `${process.env.NEXT_PUBLIC_PWA_URL}${table.qrUrl}`
      }
      return table
    } catch (error) {
      throw handleApiError(error)
    }
  },

  async remove(tableId: string): Promise<void> {
    try {
      await apiClient.delete(TABLES_ENDPOINTS.DELETE(tableId))
    } catch (error) {
      throw handleApiError(error)
    }
  },
}
