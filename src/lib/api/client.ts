import axios, { type AxiosInstance, type AxiosRequestConfig } from 'axios'

const createApiClient = (baseURL: string): AxiosInstance => {
  const client = axios.create({
    baseURL,
    timeout: 10000,
    transformRequest: [
      (data, headers) => {
        if (data instanceof FormData) {
          headers.delete('Content-Type')
          return data
        }
        if (data !== undefined && data !== null) {
          headers.set('Content-Type', 'application/json')
          return JSON.stringify(data)
        }
        return data
      },
    ],
  })

  return client
}

export const apiClient = createApiClient(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000')

export type { AxiosInstance, AxiosRequestConfig }
export { createApiClient }
