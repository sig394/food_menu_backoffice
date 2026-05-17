import type { AxiosInstance, InternalAxiosRequestConfig, AxiosResponse } from 'axios';
import { apiClient } from './client';

export interface AuthTokens {
  accessToken: string;
  refreshToken?: string;
}

// Store tokens externally - call setTokens() on login
let tokens: AuthTokens | null = null;

export const setTokens = (newTokens: AuthTokens) => {
  tokens = newTokens;
};

export const clearTokens = () => {
  tokens = null;
};

export const getTokens = (): AuthTokens | null => tokens;

// Request interceptor: inject Bearer token
const requestInterceptor = (config: InternalAxiosRequestConfig): InternalAxiosRequestConfig => {
  if (tokens?.accessToken) {
    config.headers.Authorization = `Bearer ${tokens.accessToken}`;
  }
  return config;
};

// Response interceptor: handle errors
const responseInterceptor = (response: AxiosResponse): AxiosResponse => {
  return response;
};

export const setupInterceptors = (client: AxiosInstance): void => {
  client.interceptors.request.use(requestInterceptor, (error) => {
    return Promise.reject(error);
  });

  client.interceptors.response.use(responseInterceptor, async (error) => {
    const originalRequest = error.config;

    // Handle 401 Unauthorized - token expired
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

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

      clearTokens();
      // Redirect to login on unauthorized
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  });
};

// Initialize interceptors
setupInterceptors(apiClient);