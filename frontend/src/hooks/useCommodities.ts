import { useQuery } from '@tanstack/react-query'
import { fetchCommodities, fetchCommodityHistory } from '../api/client'

const POLL_INTERVAL_MS = 2000

export function useCommodities() {
  return useQuery({
    queryKey: ['commodities'],
    queryFn: fetchCommodities,
    refetchInterval: POLL_INTERVAL_MS,
  })
}

export function useCommodityHistory(symbol: string | null) {
  return useQuery({
    queryKey: ['commodity-history', symbol],
    queryFn: () => fetchCommodityHistory(symbol as string),
    enabled: symbol !== null,
    refetchInterval: POLL_INTERVAL_MS,
  })
}
