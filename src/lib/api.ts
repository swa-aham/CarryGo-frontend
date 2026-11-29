import axios from 'axios'

export const TOKEN_KEY = 'carrygo.accessToken'
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || ''

export const api = axios.create({
  baseURL: `${API_BASE_URL.replace(/\/$/, '')}/api`,
  headers: { Accept: 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401 && localStorage.getItem(TOKEN_KEY)) {
      localStorage.removeItem(TOKEN_KEY)
      window.dispatchEvent(new CustomEvent('carrygo:session-expired'))
    }
    return Promise.reject(error)
  },
)

export function getErrorMessage(error: unknown): string {
  if (!axios.isAxiosError(error)) return 'Something unexpected happened. Please try again.'
  const data = error.response?.data as { message?: string; validationErrors?: Record<string, string> } | undefined
  if (data?.validationErrors) return Object.values(data.validationErrors).join(' · ')
  if (data?.message) return data.message
  if (error.response?.status === 403) return 'You do not have permission to do that.'
  if (error.response?.status === 503) return 'Image uploads are unavailable until Cloudinary is configured.'
  if (!error.response) return 'Could not reach CarryGo. Check VITE_API_BASE_URL, backend availability, and whether the backend allows this site in CORS settings.'
  return 'The request could not be completed. Please try again.'
}
