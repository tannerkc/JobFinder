import { useEffect } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Sidebar } from '@/components/layout/sidebar'
import { useUIStore } from '@/stores/ui-store'
import { useJobs } from '@/hooks/use-jobs'
import DashboardPage from '@/pages/dashboard'
import JobsPage from '@/pages/jobs'
import JobDetailPage from '@/pages/job-detail'
import SearchConfigsPage from '@/pages/search-configs'
import ResumePage from '@/pages/resume'
import AnalyticsPage from '@/pages/analytics'
import SettingsPage from '@/pages/settings'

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
  const { data } = useJobs({ page: 1, per_page: 1, status: 'new', sort_by: 'date_scraped', sort_order: 'desc' })
  const newJobCount = data?.meta?.total || 0

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  return (
    <div className="flex min-h-screen">
      <Sidebar newJobCount={newJobCount} />
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/jobs" element={<JobsPage />} />
          <Route path="/jobs/:id" element={<JobDetailPage />} />
          <Route path="/search-configs" element={<SearchConfigsPage />} />
          <Route path="/resume" element={<ResumePage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </div>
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
