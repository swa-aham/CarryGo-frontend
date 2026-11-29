import { api } from './api'
import type { AuthResponse, Delivery, DeliveryHistory, Match, Offer, PackageRequest, Page, Review, Trip, User } from '../types'

export interface TripInput {
  sourceCity: string
  destinationCity: string
  departureDate: string
  availableWeightKg: number
  description?: string
}

export interface PackageInput {
  sourceCity: string
  destinationCity: string
  description: string
  weightKg: number
  budget: number
  deliveryDeadline: string
}

function normalizePage<T>(result: Page<T> | T[]): Page<T> {
  if (!Array.isArray(result)) return result
  return { content: result, totalElements: result.length, totalPages: 1, number: 0, size: result.length, first: true, last: true }
}

export const authService = {
  register: (body: { name: string; email: string; password: string; phone?: string; roles: string[] }) =>
    api.post<AuthResponse>('/auth/register', body).then((r) => r.data),
  login: (body: { email: string; password: string }) => api.post<AuthResponse>('/auth/login', body).then((r) => r.data),
  me: () => api.get<User>('/auth/me').then((r) => r.data),
}

export const profileService = {
  me: () => api.get<User>('/profiles/me').then((r) => r.data),
  update: (body: { name: string; email?: string; phone?: string; profileImageUrl?: string }) =>
    api.put<User>('/profiles/me', body).then((r) => r.data),
  get: (id: number) => api.get<User>(`/profiles/${id}`).then((r) => r.data),
  reviews: (id: number) => api.get<Review[]>(`/profiles/${id}/reviews`).then((r) => r.data),
}

export const tripService = {
  list: async (params: { source?: string; destination?: string; from?: string; page?: number; size?: number } = {}) =>
    normalizePage((await api.get<Page<Trip> | Trip[]>('/trips', { params })).data),
  mine: async (page = 0, size = 50) =>
    normalizePage((await api.get<Page<Trip> | Trip[]>('/trips/mine', { params: { page, size } })).data).content,
  get: (id: number) => api.get<Trip>(`/trips/${id}`).then((r) => r.data),
  create: (body: TripInput) => api.post<Trip>('/trips', body).then((r) => r.data),
  update: (id: number, body: TripInput) => api.put<Trip>(`/trips/${id}`, body).then((r) => r.data),
  cancel: (id: number) => api.delete<Trip>(`/trips/${id}`).then((r) => r.data),
  matches: (id: number) => api.get<Match[]>(`/trips/${id}/matches`).then((r) => r.data),
}

export const packageService = {
  list: async (params: { source?: string; destination?: string; before?: string; page?: number; size?: number } = {}) =>
    normalizePage((await api.get<Page<PackageRequest> | PackageRequest[]>('/packages', { params })).data),
  mine: async (page = 0, size = 50) =>
    normalizePage((await api.get<Page<PackageRequest> | PackageRequest[]>('/packages/mine', { params: { page, size } })).data).content,
  get: (id: number) => api.get<PackageRequest>(`/packages/${id}`).then((r) => r.data),
  create: (body: PackageInput) => api.post<PackageRequest>('/packages', body).then((r) => r.data),
  update: (id: number, body: PackageInput) => api.put<PackageRequest>(`/packages/${id}`, body).then((r) => r.data),
  cancel: (id: number) => api.delete<PackageRequest>(`/packages/${id}`).then((r) => r.data),
  matches: (id: number) => api.get<Match[]>(`/packages/${id}/matches`).then((r) => r.data),
  uploadImage: (id: number, file: File, onUploadProgress?: (percent: number) => void) => {
    const data = new FormData()
    data.append('file', file)
    return api.post<PackageRequest>(`/packages/${id}/images`, data, {
      onUploadProgress: (event) => {
        if (event.total) onUploadProgress?.(Math.round((event.loaded * 100) / event.total))
      },
    }).then((r) => r.data)
  },
  deleteImage: (id: number, imageId: number) =>
    api.delete<PackageRequest>(`/packages/${id}/images/${imageId}`).then((r) => r.data),
}

export const offerService = {
  sent: () => api.get<Offer[]>('/offers/sent').then((r) => r.data),
  received: () => api.get<Offer[]>('/offers/received').then((r) => r.data),
  get: (id: number) => api.get<Offer>(`/offers/${id}`).then((r) => r.data),
  forPackage: (id: number) => api.get<Offer[]>(`/packages/${id}/offers`).then((r) => r.data),
  create: (packageId: number, body: { tripId: number; proposedPrice: number; message?: string }) =>
    api.post<Offer>(`/packages/${packageId}/offers`, body).then((r) => r.data),
  accept: (id: number) => api.patch<Offer>(`/offers/${id}/accept`).then((r) => r.data),
  reject: (id: number) => api.patch<Offer>(`/offers/${id}/reject`).then((r) => r.data),
  withdraw: (id: number) => api.patch<Offer>(`/offers/${id}/withdraw`).then((r) => r.data),
}

export const deliveryService = {
  mine: () => api.get<Delivery[]>('/deliveries/mine').then((r) => r.data),
  get: (id: number) => api.get<Delivery>(`/deliveries/${id}`).then((r) => r.data),
  history: (id: number) => api.get<DeliveryHistory[]>(`/deliveries/${id}/history`).then((r) => r.data),
  reviews: (id: number) => api.get<Review[]>(`/deliveries/${id}/reviews`).then((r) => r.data),
  updateStatus: (id: number, status: string, notes?: string) =>
    api.patch<Delivery>(`/deliveries/${id}/status`, { status, notes }).then((r) => r.data),
  review: (id: number, body: { rating: number; comment?: string }) =>
    api.post<Review>(`/deliveries/${id}/reviews`, body).then((r) => r.data),
}
