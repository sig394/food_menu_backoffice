export interface TopProduct {
  productId: string
  name: string
  quantity: number
}

export interface BranchStats {
  revenueToday: number
  revenueYesterday: number
  ordersToday: number
  avgTicket: number
  activeOrders: number
  occupiedTables: number
  topProducts: TopProduct[]
}
