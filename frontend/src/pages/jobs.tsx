import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PageWrapper } from '@/components/layout/page-wrapper'
import { JobFilters } from '@/components/jobs/job-filters'
import { JobList } from '@/components/jobs/job-list'
import { useJobs } from '@/hooks/use-jobs'
import type { JobFilters as FilterState } from '@/types/job'

function useFiltersFromURL(): [FilterState, (updates: Partial<FilterState>) => void] {
  const [searchParams, setSearchParams] = useSearchParams()

  const filters: FilterState = {
    page: Number(searchParams.get('page')) || 1,
    per_page: Number(searchParams.get('per_page')) || 25,
    status: searchParams.get('status') || undefined,
    state: searchParams.get('state') || undefined,
    city: searchParams.get('city') || undefined,
    source: searchParams.get('source') || undefined,
    is_remote: searchParams.get('is_remote') === 'true' ? true : undefined,
    search: searchParams.get('search') || undefined,
    bookmarked: searchParams.get('bookmarked') === 'true' ? true : undefined,
    sort_by: searchParams.get('sort_by') || 'date_scraped',
    sort_order: searchParams.get('sort_order') || 'desc',
  }

  const updateFilters = (updates: Partial<FilterState>) => {
    const next = { ...filters, ...updates }
    const params = new URLSearchParams()
    Object.entries(next).forEach(([k, v]) => {
      if (v !== undefined && v !== '' && v !== null) {
        params.set(k, String(v))
      }
    })
    setSearchParams(params, { replace: true })
  }

  return [filters, updateFilters]
}

export default function JobsPage() {
  const [filters, setFilters] = useFiltersFromURL()
  const { data, isLoading } = useJobs(filters)

  const jobs = data?.data || undefined
  const totalPages = data?.meta?.total_pages || 1
  const total = data?.meta?.total || 0

  return (
    <PageWrapper title="Jobs" description={`${total} job${total !== 1 ? 's' : ''} found`}>
      <div className="space-y-4">
        <JobFilters filters={filters} onChange={setFilters} />
        <JobList
          jobs={jobs}
          isLoading={isLoading}
          page={filters.page}
          totalPages={totalPages}
          onPageChange={(page) => setFilters({ page })}
        />
      </div>
    </PageWrapper>
  )
}
