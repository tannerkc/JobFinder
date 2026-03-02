import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api-client'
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
  return useMutation({
    mutationFn: () => api.post<ScanResult[]>('/scans/trigger-all'),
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
