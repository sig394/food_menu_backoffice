import { apiClient } from '@/lib/api/client'
import { MENU_ENDPOINTS } from '@/lib/api/endpoints'
import { handleApiError } from '@/lib/api/errors'
import type {
  BranchMenuItem,
  BranchMenuProduct,
  AssignCategoryDto,
  UpdateMenuItemDto,
  AssignProductDto,
  UpdateMenuProductDto,
} from './types'

// Raw API shapes: the menu endpoint returns product fields flattened,
// without the nested `product` object the UI types expect.
type RawMenuProduct = Omit<BranchMenuProduct, 'product'> & {
  name: string
  description: string | null
  price: number
  imageUrl: string | null
}

type RawMenuItem = Omit<BranchMenuItem, 'products'> & {
  products: RawMenuProduct[]
}

export const menuService = {
  async getMenu(branchId: string): Promise<BranchMenuItem[]> {
    try {
      const { data } = await apiClient.get(MENU_ENDPOINTS.GET(branchId))
      const raw = data.data ?? data
      const menu = Array.isArray(raw) ? raw : (raw.menu ?? raw.menuItems ?? raw.items ?? [])

      // HOTFIX: The API returns products as a flat structure inside the menu,
      // but the frontend expects a nested `product` object. We map it here.
      return menu.map((item: RawMenuItem) => ({
        ...item,
        products: item.products.map((p: RawMenuProduct) => ({
          ...p,
          product: {
            id: p.productId,
            name: p.name,
            description: p.description,
            price: p.price,
            imageUrl: p.imageUrl,
          },
        })),
      }))
    } catch (error) {
      throw handleApiError(error)
    }
  },

  async assignCategory(branchId: string, dto: AssignCategoryDto): Promise<BranchMenuItem> {
    try {
      const { data } = await apiClient.post(MENU_ENDPOINTS.ASSIGN_CATEGORY(branchId), dto)
      return data.data?.menuItem ?? data.data ?? data
    } catch (error) {
      throw handleApiError(error)
    }
  },

  async updateMenuItem(menuItemId: string, dto: UpdateMenuItemDto): Promise<void> {
    try {
      await apiClient.patch(MENU_ENDPOINTS.UPDATE_ITEM(menuItemId), dto)
    } catch (error) {
      throw handleApiError(error)
    }
  },

  async removeMenuItem(menuItemId: string): Promise<void> {
    try {
      await apiClient.delete(MENU_ENDPOINTS.DELETE_ITEM(menuItemId))
    } catch (error) {
      throw handleApiError(error)
    }
  },

  async assignProduct(dto: AssignProductDto): Promise<BranchMenuProduct> {
    try {
      const { data } = await apiClient.post(MENU_ENDPOINTS.ASSIGN_PRODUCT, dto)
      return data.data?.menuProduct ?? data.data ?? data
    } catch (error) {
      throw handleApiError(error)
    }
  },

  async updateMenuProduct(menuProductId: string, dto: UpdateMenuProductDto): Promise<void> {
    try {
      await apiClient.patch(MENU_ENDPOINTS.UPDATE_PRODUCT(menuProductId), dto)
    } catch (error) {
      throw handleApiError(error)
    }
  },

  async removeMenuProduct(menuProductId: string): Promise<void> {
    try {
      await apiClient.delete(MENU_ENDPOINTS.DELETE_PRODUCT(menuProductId))
    } catch (error) {
      throw handleApiError(error)
    }
  },
}
