export interface CommoditySnapshot {
  symbol: string
  name: string
  unit: string
  price: number
  change: number
  changePct: number
  updatedAt: number
}

export interface HistoryPoint {
  t: number
  price: number
}
