import { JobCard } from './job-card'
import { Pagination } from '@/components/shared/pagination'
import { ListSkeleton } from '@/components/shared/loading-skeleton'
import { EmptyState } from '@/components/shared/empty-state'
import { Briefcase } from 'lucide-react'
import type { Job } from '@/types/job'

interface JobListProps {
  jobs: Job[] | undefined
  isLoading: boolean
  page: number
  totalPages: number
  onPageChange: (page: number) => void
}

export function JobList({ jobs, isLoading, page, totalPages, onPageChange }: JobListProps) {
  if (isLoading) return <ListSkeleton count={5} />

  if (!jobs || jobs.length === 0) {
    return (
      <EmptyState
        icon={<Briefcase className="h-12 w-12" />}
        title="No jobs found"
        description="Try adjusting your filters, or trigger a new scan to find jobs."
      />
    )
  }

  return (
    <div>
      <div className="space-y-3">
        {jobs.map((job) => (
          <JobCard key={job.id} job={job} />
        ))}
      </div>
      <Pagination page={page} totalPages={totalPages} onPageChange={onPageChange} />
    </div>
  )
}
