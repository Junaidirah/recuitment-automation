import axios from 'axios'
import { getMockData } from './mockData'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001',
})

export async function apiGet<T>(endpoint: string): Promise<T> {
  if (USE_MOCK) return getMockData(endpoint) as T
  const res = await apiClient.get(endpoint)
  return res.data
}

export async function apiPatch<T>(endpoint: string, body: unknown): Promise<T> {
  if (USE_MOCK) return getMockData(endpoint) as T
  const res = await apiClient.patch(endpoint, body)
  return res.data
}

export async function apiPost<T>(endpoint: string, body: unknown): Promise<T> {
  if (USE_MOCK) return getMockData(endpoint) as T
  const res = await apiClient.post(endpoint, body)
  return res.data
}
