export type Role = 'SENDER' | 'TRAVELER' | 'ADMIN'
export type TripStatus = 'ACTIVE' | 'FULL' | 'COMPLETED' | 'CANCELLED'
export type PackageStatus = 'OPEN' | 'OFFER_RECEIVED' | 'MATCHED' | 'IN_DELIVERY' | 'DELIVERED' | 'CANCELLED'
export type OfferStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'WITHDRAWN'
export type DeliveryStatus = 'ACCEPTED' | 'PICKED_UP' | 'IN_TRANSIT' | 'DELIVERED' | 'CANCELLED'

export interface User {
  id: number
  name: string
  email: string
  phone: string | null
  profileImageUrl: string | null
  roles: Role[]
  createdAt: string
  averageRating: number | null
  reviewCount: number
}

export interface AuthResponse {
  token: string
  tokenType: string
  expiresInMs: number
  user: User
}

export interface Page<T> {
  content: T[]
  totalElements: number
  totalPages: number
  number: number
  size: number
  first: boolean
  last: boolean
}

export interface Trip {
  id: number
  traveler: User
  sourceCity: string
  destinationCity: string
  departureDate: string
  availableWeightKg: number
  description: string | null
  status: TripStatus
  createdAt: string
}

export interface PackageImage {
  id: number
  imageUrl: string
  publicId: string
  format: string | null
  fileSize: number | null
  displayOrder: number
  createdAt: string
}

export interface PackageRequest {
  id: number
  sender: User
  sourceCity: string
  destinationCity: string
  description: string
  weightKg: number
  budget: number
  deliveryDeadline: string
  status: PackageStatus
  createdAt: string
  images: PackageImage[]
}

export interface Match {
  trip: Trip
  packageRequest: PackageRequest
}

export interface Offer {
  id: number
  tripId: number
  packageId: number
  traveler: User
  proposedPrice: number
  message: string | null
  status: OfferStatus
  createdAt: string
}

export interface DeliveryHistory {
  id: number
  updatedBy: number
  updatedByName: string
  status: DeliveryStatus
  notes: string | null
  createdAt: string
}

export interface Delivery {
  id: number
  offerId: number
  packageId: number
  trip: Trip
  packageRequest: PackageRequest
  status: DeliveryStatus
  createdAt: string
  updatedAt: string
  history: DeliveryHistory[]
}

export interface Review {
  id: number
  deliveryId: number
  reviewer: User
  reviewee: User
  rating: number
  comment: string | null
  createdAt: string
}
