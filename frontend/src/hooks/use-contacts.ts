import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api-client'
import type { Contact, ContactCreate, Interaction } from '@/types/contact'

export function useContacts(filters?: {
  page?: number
  per_page?: number
  company?: string
  relationship?: string
  search?: string
}) {
  const params = new URLSearchParams()
  if (filters?.page) params.set('page', String(filters.page))
  if (filters?.per_page) params.set('per_page', String(filters.per_page))
  if (filters?.company) params.set('company', filters.company)
  if (filters?.relationship) params.set('relationship', filters.relationship)
  if (filters?.search) params.set('search', filters.search)

  return useQuery({
    queryKey: ['contacts', filters],
    queryFn: () => api.get<Contact[]>(`/contacts?${params.toString()}`),
  })
}

export function useContact(id: number | undefined) {
  return useQuery({
    queryKey: ['contact', id],
    queryFn: () => api.get<Contact>(`/contacts/${id}`),
    enabled: !!id,
  })
}

export function useCreateContact() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: ContactCreate) => api.post<Contact>('/contacts', data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['contacts'] })
    },
  })
}

export function useUpdateContact() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...data }: { id: number } & Partial<ContactCreate>) =>
      api.patch<Contact>(`/contacts/${id}`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['contacts'] })
      qc.invalidateQueries({ queryKey: ['contact'] })
    },
  })
}

export function useDeleteContact() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api.delete(`/contacts/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['contacts'] })
    },
  })
}

export function useAddInteraction() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      contactId,
      interaction_type,
      notes,
    }: {
      contactId: number
      interaction_type: string
      notes?: string
    }) =>
      api.post<Interaction>(`/contacts/${contactId}/interactions`, {
        interaction_type,
        notes,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['contacts'] })
      qc.invalidateQueries({ queryKey: ['contact'] })
    },
  })
}

export function useJobContacts(jobId: string | undefined) {
  return useQuery({
    queryKey: ['job-contacts', jobId],
    queryFn: () => api.get<Contact[]>(`/jobs/${jobId}/contacts`),
    enabled: !!jobId,
  })
}

export function useLinkContact() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ jobId, contactId }: { jobId: string; contactId: number }) =>
      api.post(`/jobs/${jobId}/contacts`, { contact_id: contactId }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['job-contacts'] })
      qc.invalidateQueries({ queryKey: ['job'] })
    },
  })
}

export function useUnlinkContact() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ jobId, contactId }: { jobId: string; contactId: number }) =>
      api.delete(`/jobs/${jobId}/contacts/${contactId}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['job-contacts'] })
      qc.invalidateQueries({ queryKey: ['job'] })
    },
  })
}
