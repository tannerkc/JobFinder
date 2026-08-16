import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Link } from 'react-router-dom'
import { Search, Trash2 } from 'lucide-react'
import { PageWrapper } from '@/components/layout/page-wrapper'
import { JobFilters } from '@/components/jobs/job-filters'
import { JobList } from '@/components/jobs/job-list'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { useJobs, useClearOrphanedJobs } from '@/hooks/use-jobs'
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
  const clearOrphaned = useClearOrphanedJobs()
  const [showClearConfirm, setShowClearConfirm] = useState(false)

  const jobs = data?.data || undefined
  const totalPages = data?.meta?.total_pages || 1
  const total = data?.meta?.total || 0

  return (
    <PageWrapper
      title="Job matches"
      description={`${total} role${total !== 1 ? 's' : ''} found · Review, save, or move each one forward`}
      actions={
        <Link to="/search-configs" className="secondary-button h-9" aria-label="Edit job searches">
          <Search className="h-4 w-4" /> <span className="hidden sm:inline">Edit searches</span>
        </Link>
      }
    >
      <div className="space-y-4">
        <JobFilters filters={filters} onChange={setFilters} />
        <JobList
          jobs={jobs}
          isLoading={isLoading}
          page={filters.page}
          totalPages={totalPages}
          onPageChange={(page) => setFilters({ page })}
        />

        <details className="ml-auto w-fit text-right">
          <summary className="text-xs font-medium text-muted-foreground hover:text-foreground">Job list maintenance</summary>
          <div className="mt-2 rounded-xl border bg-card p-3 text-left shadow-sm">
            <p className="max-w-sm text-xs leading-5 text-muted-foreground">Remove jobs left behind by a deleted search. Bookmarked jobs are always kept.</p>
            <button
              onClick={() => setShowClearConfirm(true)}
              className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-destructive hover:underline"
            >
              <Trash2 className="h-3.5 w-3.5" /> Remove unlinked jobs
            </button>
          </div>
        </details>
      </div>

      <ConfirmDialog
        open={showClearConfirm}
        title="Remove unlinked jobs"
        description="This deletes jobs whose original search no longer exists. Bookmarked jobs will be kept."
        confirmLabel="Remove jobs"
        variant="destructive"
        onConfirm={() => {
          clearOrphaned.mutate()
          setShowClearConfirm(false)
        }}
        onCancel={() => setShowClearConfirm(false)}
      />
    </PageWrapper>
  )
}
