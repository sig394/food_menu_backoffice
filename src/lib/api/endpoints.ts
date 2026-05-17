// Base paths
export const API_BASE_PATH = '/api/v1';

// Auth endpoints
export const AUTH_ENDPOINTS = {
  LOGIN: `${API_BASE_PATH}/auth/login`,
  LOGOUT: `${API_BASE_PATH}/auth/logout`,
  REFRESH: `${API_BASE_PATH}/auth/refresh`,
  ME: `${API_BASE_PATH}/auth/me`,
} as const;

// Users endpoints
export const USERS_ENDPOINTS = {
  LIST: `${API_BASE_PATH}/users`,
  GET: (id: string) => `${API_BASE_PATH}/users/${id}`,
  CREATE: `${API_BASE_PATH}/users`,
  UPDATE: (id: string) => `${API_BASE_PATH}/users/${id}`,
  DELETE: (id: string) => `${API_BASE_PATH}/users/${id}`,
} as const;

// Products endpoints
export const PRODUCTS_ENDPOINTS = {
  LIST: `${API_BASE_PATH}/products`,
  GET: (id: string) => `${API_BASE_PATH}/products/${id}`,
  CREATE: `${API_BASE_PATH}/products`,
  UPDATE: (id: string) => `${API_BASE_PATH}/products/${id}`,
  DELETE: (id: string) => `${API_BASE_PATH}/products/${id}`,
} as const;

// Orders endpoints
export const ORDERS_ENDPOINTS = {
  LIST: `${API_BASE_PATH}/orders`,
  GET: (id: string) => `${API_BASE_PATH}/orders/${id}`,
  UPDATE: (id: string) => `${API_BASE_PATH}/orders/${id}`,
  DELETE: (id: string) => `${API_BASE_PATH}/orders/${id}`,
} as const;

// Type-safe endpoint builder
export type Endpoint = string;
export type EndpointBuilder<T extends string> = (id?: string) => string;

export const buildEndpoint = <T extends string>(
  base: T,
): EndpointBuilder<T> => {
  return (id?: string) => (id ? `${base}/${id}` : base);
};