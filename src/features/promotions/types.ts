export type PromotionType = 'PERCENTAGE' | 'FIXED_AMOUNT'

export interface Promotion {
  id: string
  type: PromotionType
  value: number
  label: string | null
  startsAt: string | null
  endsAt: string | null
  isActive: boolean
}

export interface UpsertPromotionDto {
  type: PromotionType
  value: number
  label?: string
  startsAt?: string
  endsAt?: string
  isActive?: boolean
}
