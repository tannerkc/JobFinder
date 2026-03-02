import { useMutation } from '@tanstack/react-query'
import { api } from '@/lib/api-client'
import type { Suggestion } from '@/types/match'

export function useGenerateSuggestions() {
  return useMutation({
    mutationFn: (jobId: string) =>
      api.post<Suggestion[]>('/suggestions', { job_id: jobId }),
  })
}
