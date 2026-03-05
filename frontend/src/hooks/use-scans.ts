import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api-client'
import { useProfileStore } from '@/stores/profile-store'
import type { ScanResult, ScanHistory } from '@/types/search-config'

export function useTriggerScan() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (configId: number) =>
      api.post<ScanResult>('/scans/trigger', { search_config_id: configId }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['jobs'] })
      qc.invalidateQueries({ queryKey: ['scan-history'] })
      qc.invalidateQueries({ queryKey: ['search-configs'] })
    },
  })
}

export function useTriggerAllScans() {
  const qc = useQueryClient()
  const activeProfileId = useProfileStore((s) => s.activeProfileId)
  return useMutation({
    mutationFn: () => {
      const url = activeProfileId !== null
        ? `/scans/trigger-all?profile_id=${activeProfileId}`
        : '/scans/trigger-all'
      return api.post<ScanResult[]>(url)
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['jobs'] })
      qc.invalidateQueries({ queryKey: ['scan-history'] })
      qc.invalidateQueries({ queryKey: ['search-configs'] })
    },
  })
}

export function useScanHistory() {
  return useQuery({
    queryKey: ['scan-history'],
    queryFn: () => api.get<ScanHistory[]>('/scans/history'),
  })
}

export function useScanStatus() {
  return useQuery({
    queryKey: ['scan-status'],
    queryFn: () => api.get('/scans/status'),
    refetchInterval: 5000,
  })
}
