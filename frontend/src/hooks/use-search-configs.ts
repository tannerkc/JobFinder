import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api-client'
import type { SearchConfig, SearchConfigCreate } from '@/types/search-config'

export function useSearchConfigs() {
  return useQuery({
    queryKey: ['search-configs'],
    queryFn: () => api.get<SearchConfig[]>('/search-configs'),
  })
}

export function useCreateSearchConfig() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: SearchConfigCreate) => api.post<SearchConfig>('/search-configs', data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['search-configs'] }),
  })
}

export function useUpdateSearchConfig() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...data }: Partial<SearchConfig> & { id: number }) =>
      api.put<SearchConfig>(`/search-configs/${id}`, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['search-configs'] }),
  })
}

export function useDeleteSearchConfig() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api.delete(`/search-configs/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['search-configs'] }),
  })
}
