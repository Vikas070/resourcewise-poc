import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { fetchTickRate, setTickRate } from '../api/client'

const DEFAULT_INTERVAL_SECONDS = 2

export function useTickRate() {
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: ['tick-rate'],
    queryFn: fetchTickRate,
    staleTime: Infinity,
  })

  const mutation = useMutation({
    mutationFn: setTickRate,
    onSuccess: (intervalSeconds) => {
      queryClient.setQueryData(['tick-rate'], intervalSeconds)
    },
  })

  return {
    intervalSeconds: query.data ?? DEFAULT_INTERVAL_SECONDS,
    setIntervalSeconds: mutation.mutate,
  }
}
