import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api-client'
import { useProfileStore } from '@/stores/profile-store'
import type { Resume } from '@/types/resume'

export function useResumes() {
  const activeProfileId = useProfileStore((s) => s.activeProfileId)
  return useQuery({
    queryKey: ['resumes', activeProfileId],
    queryFn: () => api.get<Resume[]>(
      activeProfileId !== null ? `/resumes?profile_id=${activeProfileId}` : '/resumes'
    ),
    enabled: activeProfileId !== null,
  })
}

export function useActiveResume() {
  const activeProfileId = useProfileStore((s) => s.activeProfileId)
  return useQuery({
    queryKey: ['active-resume', activeProfileId],
    queryFn: () => api.get<Resume>(
      activeProfileId !== null ? `/resumes/active?profile_id=${activeProfileId}` : '/resumes/active'
    ),
    enabled: activeProfileId !== null,
  })
}

export function useUploadResume() {
  const qc = useQueryClient()
  const activeProfileId = useProfileStore((s) => s.activeProfileId)
  return useMutation({
    mutationFn: (file: File) => {
      const form = new FormData()
      form.append('file', file)
      const url = activeProfileId !== null
        ? `/resumes/upload?profile_id=${activeProfileId}`
        : '/resumes/upload'
      return api.upload<Resume>(url, form)
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['resumes'] })
      qc.invalidateQueries({ queryKey: ['active-resume'] })
    },
  })
}

export function useActivateResume() {
  const qc = useQueryClient()
  const activeProfileId = useProfileStore((s) => s.activeProfileId)
  return useMutation({
    mutationFn: (id: number) => {
      const url = activeProfileId !== null
        ? `/resumes/${id}/activate?profile_id=${activeProfileId}`
        : `/resumes/${id}/activate`
      return api.patch<Resume>(url)
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['resumes'] })
      qc.invalidateQueries({ queryKey: ['active-resume'] })
    },
  })
}

export function useDeleteResume() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api.delete(`/resumes/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['resumes'] })
      qc.invalidateQueries({ queryKey: ['active-resume'] })
    },
  })
}

export function useMoveResume() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, targetProfileId }: { id: number; targetProfileId: number }) =>
      api.patch<Resume>(`/resumes/${id}/move?target_profile_id=${targetProfileId}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['resumes'] })
      qc.invalidateQueries({ queryKey: ['active-resume'] })
    },
  })
}
