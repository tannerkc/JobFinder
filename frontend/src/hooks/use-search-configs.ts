import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api-client'
import { useProfileStore } from '@/stores/profile-store'
import type { SearchConfig, SearchConfigCreate } from '@/types/search-config'

export function useSearchConfigs() {
  const activeProfileId = useProfileStore((s) => s.activeProfileId)
  return useQuery({
    queryKey: ['search-configs', activeProfileId],
    queryFn: () => api.get<SearchConfig[]>(
      activeProfileId !== null ? `/search-configs?profile_id=${activeProfileId}` : '/search-configs'
    ),
    enabled: activeProfileId !== null,
  })
}

export function useCreateSearchConfig() {
  const qc = useQueryClient()
  const activeProfileId = useProfileStore((s) => s.activeProfileId)
  return useMutation({
    mutationFn: (data: SearchConfigCreate) =>
      api.post<SearchConfig>('/search-configs', { ...data, profile_id: activeProfileId }),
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
    mutationFn: ({ id, cascade }: { id: number; cascade: boolean }) =>
      api.delete(`/search-configs/${id}?cascade=${cascade}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['search-configs'] })
      qc.invalidateQueries({ queryKey: ['jobs'] })
    },
  })
}
