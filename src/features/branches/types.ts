export interface Branch {
  id: string
  name: string
  address?: string
  phone?: string
  latitude?: number | null
  longitude?: number | null
  isActive: boolean
  createdAt: string
}

export interface CreateBranchDto {
  name: string
  address?: string
  phone?: string
  latitude?: number
  longitude?: number
}

export interface UpdateBranchDto {
  name?: string
  address?: string
  phone?: string
  latitude?: number | null
  longitude?: number | null
  isActive?: boolean
}
