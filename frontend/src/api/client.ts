import axios from 'axios'
import type { CommoditySnapshot, HistoryPoint } from './types'

const client = axios.create({
  baseURL: 'http://127.0.0.1:8080/api',
})

export async function fetchCommodities(): Promise<CommoditySnapshot[]> {
  const { data } = await client.get<CommoditySnapshot[]>('/commodities/')
  return data
}

export async function fetchCommodityHistory(symbol: string): Promise<HistoryPoint[]> {
  const { data } = await client.get<HistoryPoint[]>('/commodities/', {
    params: { symbol, history: 1 },
  })
  return data
}

export async function fetchTickRate(): Promise<number> {
  const { data } = await client.get<{ intervalSeconds: number }>('/tick-rate/')
  return data.intervalSeconds
}

export async function setTickRate(intervalSeconds: number): Promise<number> {
  const { data } = await client.post<{ intervalSeconds: number }>('/tick-rate/', { intervalSeconds })
  return data.intervalSeconds
}
