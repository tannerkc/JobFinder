import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface UIState {
  sidebarCollapsed: boolean
  mobileNavOpen: boolean
  theme: 'light' | 'dark'
  walkthroughOpen: boolean
  hasSeenWalkthrough: boolean
  toggleSidebar: () => void
  openMobileNav: () => void
  closeMobileNav: () => void
  setTheme: (theme: 'light' | 'dark') => void
  toggleTheme: () => void
  openWalkthrough: () => void
  closeWalkthrough: () => void
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      mobileNavOpen: false,
      theme: 'light',
      walkthroughOpen: true,
      hasSeenWalkthrough: false,
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      openMobileNav: () => set({ mobileNavOpen: true }),
      closeMobileNav: () => set({ mobileNavOpen: false }),
      setTheme: (theme) => {
        document.documentElement.classList.toggle('dark', theme === 'dark')
        set({ theme })
      },
      toggleTheme: () =>
        set((s) => {
          const next = s.theme === 'light' ? 'dark' : 'light'
          document.documentElement.classList.toggle('dark', next === 'dark')
          return { theme: next }
        }),
      openWalkthrough: () => set({ walkthroughOpen: true }),
      closeWalkthrough: () => set({ walkthroughOpen: false, hasSeenWalkthrough: true }),
    }),
    { name: 'jobfinder-ui' },
  ),
)
