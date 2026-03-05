import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Profile } from '@/types/profile'

interface ProfileState {
  activeProfileId: number | null
  profiles: Profile[]
  setActiveProfileId: (id: number) => void
  setProfiles: (profiles: Profile[]) => void
}

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      activeProfileId: null,
      profiles: [],
      setActiveProfileId: (id) => set({ activeProfileId: id }),
      setProfiles: (profiles) => set({ profiles }),
    }),
    { name: 'jobfinder-profile' },
  ),
)
