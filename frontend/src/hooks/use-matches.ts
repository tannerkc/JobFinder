import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api-client'
import type { MatchResult } from '@/types/match'

export function useMatches() {
  return useQuery({
    queryKey: ['matches'],
    queryFn: () => api.get<MatchResult[]>('/matches'),
  })
}

export function useComputeMatches() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (jobIds?: string[]) =>
      api.post('/matches/compute', jobIds ? { job_ids: jobIds } : {}),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['matches'] })
      qc.invalidateQueries({ queryKey: ['jobs'] })
      qc.invalidateQueries({ queryKey: ['job'] })
    },
  })
}
