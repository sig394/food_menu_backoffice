export interface Category {
  id: string
  name: string
  imageUrl: string | null
  position: number
  isAvailable: boolean
  createdAt: string
}

export interface CreateCategoryDto {
  name: string
  image?: File
  position?: number
}

export interface UpdateCategoryDto {
  name?: string
  image?: File
  position?: number
  isAvailable?: boolean
}
