import { useEffect } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Sidebar } from '@/components/layout/sidebar'
import { Walkthrough } from '@/components/onboarding/walkthrough'
import { useUIStore } from '@/stores/ui-store'
import { useJobs } from '@/hooks/use-jobs'
import { useProfiles } from '@/hooks/use-profiles'
import DashboardPage from '@/pages/dashboard'
import JobsPage from '@/pages/jobs'
import JobDetailPage from '@/pages/job-detail'
import SearchConfigsPage from '@/pages/search-configs'
import ResumePage from '@/pages/resume'
import AnalyticsPage from '@/pages/analytics'
import SettingsPage from '@/pages/settings'
import PipelinePage from '@/pages/pipeline'
import ContactsPage from '@/pages/contacts'
import SkillsGapPage from '@/pages/skills-gap'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
})

function AppLayout() {
  const theme = useUIStore((s) => s.theme)
  useProfiles()
  const { data } = useJobs({ page: 1, per_page: 1, status: 'new', sort_by: 'date_scraped', sort_order: 'desc' })
  const newJobCount = data?.meta?.total || 0

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar newJobCount={newJobCount} />
      <div className="min-w-0 flex-1">
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/jobs" element={<JobsPage />} />
          <Route path="/jobs/:id" element={<JobDetailPage />} />
          <Route path="/search-configs" element={<SearchConfigsPage />} />
          <Route path="/resume" element={<ResumePage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/pipeline" element={<PipelinePage />} />
          <Route path="/contacts" element={<ContactsPage />} />
          <Route path="/skills-gap" element={<SkillsGapPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </div>
      <Walkthrough />
    </div>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </QueryClientProvider>
  )
}
