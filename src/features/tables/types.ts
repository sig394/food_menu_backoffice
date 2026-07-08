export interface Table {
  id: string
  token: string
  name: string
  capacity: number
  isActive: boolean
  createdAt: string
  qrUrl?: string
}

export interface CreateTableDto {
  name: string
  capacity: number
}

export interface UpdateTableDto {
  name?: string
  capacity?: number
  isActive?: boolean
}
