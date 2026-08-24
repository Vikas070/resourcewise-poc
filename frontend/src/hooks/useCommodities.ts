import { useQuery } from '@tanstack/react-query'
import { fetchCommodities, fetchCommodityHistory } from '../api/client'

export function useCommodities(pollIntervalMs: number) {
  return useQuery({
    queryKey: ['commodities'],
    queryFn: fetchCommodities,
    refetchInterval: pollIntervalMs,
    refetchIntervalInBackground: true,
  })
}

export function useCommodityHistory(symbol: string | null, pollIntervalMs: number) {
  return useQuery({
    queryKey: ['commodity-history', symbol],
    queryFn: () => fetchCommodityHistory(symbol as string),
    enabled: symbol !== null,
    refetchInterval: pollIntervalMs,
    refetchIntervalInBackground: true,
  })
}
