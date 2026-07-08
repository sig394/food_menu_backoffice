import type { AxiosInstance, InternalAxiosRequestConfig, AxiosResponse } from 'axios'
import { apiClient } from './client'

export interface AuthTokens {
  accessToken: string
  refreshToken?: string
}

// Store tokens externally - call setTokens() on login
let tokens: AuthTokens | null = null

export const setTokens = (newTokens: AuthTokens) => {
  tokens = newTokens
}

export const clearTokens = () => {
  tokens = null
}

export const getTokens = (): AuthTokens | null => tokens

// Request interceptor: inject Bearer token + trace
const requestInterceptor = (config: InternalAxiosRequestConfig): InternalAxiosRequestConfig => {
  if (tokens?.accessToken) {
    config.headers.Authorization = `Bearer ${tokens.accessToken}`
  }

  const bodyInfo =
    config.data instanceof FormData
      ? Object.fromEntries(
          [...config.data.entries()].map(([k, v]) => [
            k,
            v instanceof File ? `File(${v.name}, ${v.type}, ${v.size}b)` : v,
          ]),
        )
      : config.data

  console.groupCollapsed(`[API] ${config.method?.toUpperCase()} ${config.url}`)
  console.log('Content-Type:', config.headers['Content-Type'] ?? '(not set — browser will assign)')
  console.log('Body:', bodyInfo)
  console.groupEnd()

  return config
}

// Response interceptor: handle errors
const responseInterceptor = (response: AxiosResponse): AxiosResponse => {
  console.log(`[API] ${response.status} ${response.config.url} →`, response.data)
  return response
}

export const setupInterceptors = (client: AxiosInstance): void => {
  client.interceptors.request.use(requestInterceptor, (error) => {
    return Promise.reject(error)
  })

  client.interceptors.response.use(responseInterceptor, async (error) => {
    const originalRequest = error.config

    console.log(
      `[API] ${error.response?.status ?? '(no response)'} ${originalRequest?.url} →`,
      error.response?.data ?? error.message,
    )

    // Handle 401 Unauthorized - token expired
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true

      // TODO: Implement refresh token logic when backend supports it
      // if (tokens?.refreshToken) {
      //   try {
      //     const response = await axios.post(`${baseURL}/auth/refresh`, {
      //       refreshToken: tokens.refreshToken,
      //     });
      //     const { accessToken } = response.data;
      //     setTokens({ ...tokens, accessToken });
      //     originalRequest.headers.Authorization = `Bearer ${accessToken}`;
      //     return client(originalRequest);
      //   } catch (refreshError) {
      //     clearTokens();
      //     window.location.href = '/login';
      //     return Promise.reject(refreshError);
      //   }
      // }

      clearTokens()
      // Clear the session cookie before redirecting so the middleware doesn't
      // bounce the user back to /home (it redirects /login → /home when cookie exists).
      if (typeof window !== 'undefined') {
        fetch('/api/auth/logout', { method: 'POST' }).finally(() => {
          window.location.href = '/login'
        })
      }
    }

    return Promise.reject(error)
  })
}

// Initialize interceptors
setupInterceptors(apiClient)
