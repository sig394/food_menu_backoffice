import axios, type AxiosInstance, type AxiosRequestConfig } from 'axios';

const createApiClient = (baseURL: string): AxiosInstance => {
  const client = axios.create({
    baseURL,
    headers: {
      'Content-Type': 'application/json',
    },
    timeout: 10000,
  });

  return client;
};

export const apiClient = createApiClient(
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000',
);

export type { AxiosInstance, AxiosRequestConfig };
export { createApiClient };