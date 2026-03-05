import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api-client'
import { useProfileStore } from '@/stores/profile-store'
import type { Job, JobFilters, JobNote } from '@/types/job'

export function useJobs(filters: JobFilters) {
  const activeProfileId = useProfileStore((s) => s.activeProfileId)

  const params = new URLSearchParams()
  params.set('page', String(filters.page))
  params.set('per_page', String(filters.per_page))
  params.set('sort_by', filters.sort_by)
  params.set('sort_order', filters.sort_order)
  if (filters.status) params.set('status', filters.status)
  if (filters.state) params.set('state', filters.state)
  if (filters.city) params.set('city', filters.city)
  if (filters.source) params.set('source', filters.source)
  if (filters.is_remote !== undefined) params.set('is_remote', String(filters.is_remote))
  if (filters.search) params.set('search', filters.search)
  if (filters.bookmarked !== undefined) params.set('bookmarked', String(filters.bookmarked))
  if (filters.min_match_score !== undefined) params.set('min_match_score', String(filters.min_match_score))
  if (filters.search_config_id !== undefined) params.set('search_config_id', String(filters.search_config_id))
  if (activeProfileId !== null) params.set('profile_id', String(activeProfileId))

  return useQuery({
    queryKey: ['jobs', filters, activeProfileId],
    queryFn: () => api.get<Job[]>(`/jobs?${params.toString()}`),
    enabled: activeProfileId !== null,
  })
}

export function useJob(id: string | undefined) {
  return useQuery({
    queryKey: ['job', id],
    queryFn: () => api.get<Job>(`/jobs/${id}`),
    enabled: !!id,
  })
}

export function useUpdateJobStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api.patch(`/jobs/${id}/status`, { status }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['jobs'] })
      qc.invalidateQueries({ queryKey: ['job'] })
    },
  })
}

export function useToggleBookmark() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, is_bookmarked }: { id: string; is_bookmarked: boolean }) =>
      api.patch(`/jobs/${id}/bookmark`, { is_bookmarked }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['jobs'] })
      qc.invalidateQueries({ queryKey: ['job'] })
    },
  })
}

export function useAddNote() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ jobId, content }: { jobId: string; content: string }) =>
      api.post<JobNote>(`/jobs/${jobId}/notes`, { content }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['job'] }),
  })
}

export function useClearOrphanedJobs() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => api.delete<{ deleted: number }>('/jobs/orphaned'),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['jobs'] }),
  })
}

export function useDeleteNote() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ jobId, noteId }: { jobId: string; noteId: number }) =>
      api.delete(`/jobs/${jobId}/notes/${noteId}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['job'] }),
  })
}
