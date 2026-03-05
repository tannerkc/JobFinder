import { useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api-client'
import { useProfileStore } from '@/stores/profile-store'
import type { Profile, ProfileCreate, ProfileUpdate } from '@/types/profile'

export function useProfiles() {
  const { activeProfileId, setActiveProfileId, setProfiles } = useProfileStore()

  const query = useQuery({
    queryKey: ['profiles'],
    queryFn: () => api.get<Profile[]>('/profiles'),
  })

  useEffect(() => {
    if (query.data?.data) {
      setProfiles(query.data.data)
      if (activeProfileId === null && query.data.data.length > 0) {
        setActiveProfileId(query.data.data[0].id)
      }
    }
  }, [query.data])

  return query
}

export function useCreateProfile() {
  const qc = useQueryClient()
  const { setActiveProfileId } = useProfileStore()
  return useMutation({
    mutationFn: (data: ProfileCreate) => api.post<Profile>('/profiles', data),
    onSuccess: (result) => {
      if (result.data) setActiveProfileId(result.data.id)
      qc.invalidateQueries({ queryKey: ['profiles'] })
    },
  })
}

export function useUpdateProfile() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...data }: ProfileUpdate & { id: number }) =>
      api.patch<Profile>(`/profiles/${id}`, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['profiles'] }),
  })
}

export function useDeleteProfile() {
  const qc = useQueryClient()
  const { activeProfileId, profiles, setActiveProfileId } = useProfileStore()
  return useMutation({
    mutationFn: ({ id, reassign_to }: { id: number; reassign_to?: number }) => {
      const url = reassign_to !== undefined
        ? `/profiles/${id}?reassign_to=${reassign_to}`
        : `/profiles/${id}`
      return api.delete(url)
    },
    onSuccess: (_, { id }) => {
      if (activeProfileId === id) {
        const next = profiles.find((p) => p.id !== id)
        if (next) setActiveProfileId(next.id)
      }
      qc.invalidateQueries({ queryKey: ['profiles'] })
      qc.invalidateQueries({ queryKey: ['jobs'] })
      qc.invalidateQueries({ queryKey: ['search-configs'] })
      qc.invalidateQueries({ queryKey: ['resumes'] })
    },
  })
}
