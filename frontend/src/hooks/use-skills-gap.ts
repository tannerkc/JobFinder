import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api-client'
import type { SkillsGapReport, SkillDemandResponse, SkillTrend } from '@/types/skills-gap'

export function useSkillsGapReport(searchConfigId?: number) {
  const params = new URLSearchParams()
  if (searchConfigId) params.set('search_config_id', String(searchConfigId))

  return useQuery({
    queryKey: ['skills-gap', searchConfigId],
    queryFn: () => api.get<SkillsGapReport>(`/skills-gap?${params.toString()}`),
  })
}

export function useSkillDemand(searchConfigId?: number, limit: number = 20) {
  const params = new URLSearchParams()
  if (searchConfigId) params.set('search_config_id', String(searchConfigId))
  params.set('limit', String(limit))

  return useQuery({
    queryKey: ['skills-demand', searchConfigId, limit],
    queryFn: () => api.get<SkillDemandResponse>(`/skills-gap/demand?${params.toString()}`),
  })
}

export function useSkillTrends(skills: string[], searchConfigId?: number) {
  const params = new URLSearchParams()
  if (skills.length > 0) params.set('skills', skills.join(','))
  if (searchConfigId) params.set('search_config_id', String(searchConfigId))

  return useQuery({
    queryKey: ['skills-trends', skills, searchConfigId],
    queryFn: () => api.get<SkillTrend[]>(`/skills-gap/trends?${params.toString()}`),
    enabled: skills.length > 0,
  })
}

export function useTriggerSkillExtraction() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (searchConfigId?: number) =>
      api.post('/skills-gap/extract', { search_config_id: searchConfigId }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['skills-gap'] })
      qc.invalidateQueries({ queryKey: ['skills-demand'] })
      qc.invalidateQueries({ queryKey: ['skills-trends'] })
    },
  })
}
