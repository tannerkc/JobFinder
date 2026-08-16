import { JobCard } from './job-card'
import { Pagination } from '@/components/shared/pagination'
import { ListSkeleton } from '@/components/shared/loading-skeleton'
import { EmptyState } from '@/components/shared/empty-state'
import { Briefcase } from 'lucide-react'
import { Link } from 'react-router-dom'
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
        description="Try clearing a filter. If you have not run a search yet, create one and choose Find jobs."
        action={<Link to="/search-configs" className="primary-button">Open job searches</Link>}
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
