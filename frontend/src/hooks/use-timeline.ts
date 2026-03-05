import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api-client'
import type { StageTransition, PipelineStageSummary } from '@/types/timeline'

export function useTimeline(jobId: string | undefined) {
  return useQuery({
    queryKey: ['timeline', jobId],
    queryFn: () => api.get<StageTransition[]>(`/jobs/${jobId}/timeline`),
    enabled: !!jobId,
  })
}

export function usePipelineSummary() {
  return useQuery({
    queryKey: ['pipeline-summary'],
    queryFn: () => api.get<PipelineStageSummary[]>('/pipeline/summary'),
  })
}

export function useAddStage() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      jobId,
      stage,
      contact_name,
      contact_email,
      contact_title,
      notes,
    }: {
      jobId: string
      stage: string
      contact_name?: string
      contact_email?: string
      contact_title?: string
      notes?: string
    }) =>
      api.post<StageTransition>(`/jobs/${jobId}/timeline`, {
        stage,
        contact_name,
        contact_email,
        contact_title,
        notes,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['timeline'] })
      qc.invalidateQueries({ queryKey: ['job'] })
      qc.invalidateQueries({ queryKey: ['jobs'] })
      qc.invalidateQueries({ queryKey: ['pipeline-summary'] })
    },
  })
}

export function useUpdateStage() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      jobId,
      stageId,
      ...data
    }: {
      jobId: string
      stageId: number
      contact_name?: string
      contact_email?: string
      contact_title?: string
      notes?: string
    }) => api.patch<StageTransition>(`/jobs/${jobId}/timeline/${stageId}`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['timeline'] })
      qc.invalidateQueries({ queryKey: ['job'] })
    },
  })
}

export function useDeleteStage() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ jobId, stageId }: { jobId: string; stageId: number }) =>
      api.delete(`/jobs/${jobId}/timeline/${stageId}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['timeline'] })
      qc.invalidateQueries({ queryKey: ['job'] })
      qc.invalidateQueries({ queryKey: ['pipeline-summary'] })
    },
  })
}
