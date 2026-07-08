// Base paths
export const API_BASE_PATH = '/api/v1'

// Auth endpoints
export const AUTH_ENDPOINTS = {
  LOGIN: `${API_BASE_PATH}/auth/login`,
  SELECT_BRANCH: `${API_BASE_PATH}/auth/select-branch`,
  LOGOUT: `${API_BASE_PATH}/auth/logout`,
  REFRESH: `${API_BASE_PATH}/auth/refresh`,
  ME: `${API_BASE_PATH}/auth/me`,
} as const

// Users endpoints
export const USERS_ENDPOINTS = {
  LIST: `${API_BASE_PATH}/users`,
  GET: (id: string) => `${API_BASE_PATH}/users/${id}`,
  CREATE: `${API_BASE_PATH}/users`,
  UPDATE: (id: string) => `${API_BASE_PATH}/users/${id}`,
  DELETE: (id: string) => `${API_BASE_PATH}/users/${id}`,
} as const

// Products endpoints
export const PRODUCTS_ENDPOINTS = {
  LIST: `${API_BASE_PATH}/products`,
  GET: (id: string) => `${API_BASE_PATH}/products/${id}`,
  CREATE: `${API_BASE_PATH}/products`,
  UPDATE: (id: string) => `${API_BASE_PATH}/products/${id}`,
  DELETE: (id: string) => `${API_BASE_PATH}/products/${id}`,
} as const

// Promotions endpoints
export const PROMOTIONS_ENDPOINTS = {
  LIST: `${API_BASE_PATH}/promotions`,
  UPSERT: (productId: string) => `${API_BASE_PATH}/products/${productId}/promotion`,
  DELETE: (productId: string) => `${API_BASE_PATH}/products/${productId}/promotion`,
} as const

// Stats endpoints
export const STATS_ENDPOINTS = {
  GET: (branchId: string) => `${API_BASE_PATH}/branches/${branchId}/stats`,
} as const

// Orders endpoints (branch-scoped — same contract the Kitchen Display uses)
export const ORDERS_ENDPOINTS = {
  LIST: (branchId: string) => `${API_BASE_PATH}/branches/${branchId}/orders`,
  UPDATE_STATUS: (branchId: string, orderId: string) =>
    `${API_BASE_PATH}/branches/${branchId}/orders/${orderId}/status`,
} as const

// Branches endpoints
export const BRANCHES_ENDPOINTS = {
  LIST: `${API_BASE_PATH}/branches`,
  CREATE: `${API_BASE_PATH}/branches`,
  UPDATE: (id: string) => `${API_BASE_PATH}/branches/${id}`,
  DELETE: (id: string) => `${API_BASE_PATH}/branches/${id}`,
} as const

// Tables endpoints
export const TABLES_ENDPOINTS = {
  LIST: (branchId: string) => `${API_BASE_PATH}/branches/${branchId}/tables`,
  CREATE: (branchId: string) => `${API_BASE_PATH}/branches/${branchId}/tables`,
  UPDATE: (tableId: string) => `${API_BASE_PATH}/tables/${tableId}`,
  DELETE: (tableId: string) => `${API_BASE_PATH}/tables/${tableId}`,
} as const

// Categories endpoints
export const CATEGORIES_ENDPOINTS = {
  LIST: `${API_BASE_PATH}/categories`,
  CREATE: `${API_BASE_PATH}/categories`,
  UPDATE: (categoryId: string) => `${API_BASE_PATH}/categories/${categoryId}`,
  DELETE: (categoryId: string) => `${API_BASE_PATH}/categories/${categoryId}`,
} as const

// Schedules endpoints
export const SCHEDULES_ENDPOINTS = {
  LIST: (branchId: string) => `${API_BASE_PATH}/branches/${branchId}/schedules`,
  UPDATE: (branchId: string) => `${API_BASE_PATH}/branches/${branchId}/schedules`,
} as const

// Landing endpoints
export const LANDING_ENDPOINTS = {
  GET_BANNER: `${API_BASE_PATH}/landing/banner`,
  UPDATE_BANNER: `${API_BASE_PATH}/landing/banner`,
  GET_STORY: `${API_BASE_PATH}/landing/story`,
  UPDATE_STORY: `${API_BASE_PATH}/landing/story`,
  GET_SPACE: `${API_BASE_PATH}/landing/space`,
  UPDATE_SPACE: `${API_BASE_PATH}/landing/space`,
  GET_FOOTER: `${API_BASE_PATH}/landing/footer`,
  UPDATE_FOOTER: `${API_BASE_PATH}/landing/footer`,
} as const

// Menu endpoints
export const MENU_ENDPOINTS = {
  GET: (branchId: string) => `${API_BASE_PATH}/branches/${branchId}/menu`,
  ASSIGN_CATEGORY: (branchId: string) => `${API_BASE_PATH}/branches/${branchId}/menu`,
  UPDATE_ITEM: (menuItemId: string) => `${API_BASE_PATH}/menu/items/${menuItemId}`,
  DELETE_ITEM: (menuItemId: string) => `${API_BASE_PATH}/menu/items/${menuItemId}`,
  ASSIGN_PRODUCT: `${API_BASE_PATH}/menu/products`,
  UPDATE_PRODUCT: (menuProductId: string) => `${API_BASE_PATH}/menu/products/${menuProductId}`,
  DELETE_PRODUCT: (menuProductId: string) => `${API_BASE_PATH}/menu/products/${menuProductId}`,
} as const

// Type-safe endpoint builder
export type Endpoint = string
export type EndpointBuilder = (id?: string) => string

export const buildEndpoint = (base: string): EndpointBuilder => {
  return (id?: string) => (id ? `${base}/${id}` : base)
}
