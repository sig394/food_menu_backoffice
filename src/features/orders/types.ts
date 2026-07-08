export type OrderStatus = 'PENDING' | 'IN_PROGRESS' | 'READY' | 'ATTENDED' | 'CANCELLED'

export interface OrderModifier {
  nameSnapshot: string
  priceSnapshot: number
}

export interface OrderItem {
  id: string
  nameSnapshot: string
  priceSnapshot: number
  quantity: number
  note: string | null
  modifiers: OrderModifier[]
}

export interface Order {
  id: string
  orderNumber: number
  status: OrderStatus
  totalAmount: number
  tableId: string | null
  table: { name: string } | null
  createdAt: string
  items: OrderItem[]
}
