import { Link } from 'react-router-dom'
import { MapPin, Building2, Calendar, Bookmark, ExternalLink } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatDate, formatSalary } from '@/lib/utils'
import { JobStatusBadge } from './job-status-badge'
import { MatchScoreBadge } from './match-score-badge'
import { useToggleBookmark } from '@/hooks/use-jobs'
import { CompanyContactsBadge } from '@/components/contacts/company-contacts-badge'
import type { Job } from '@/types/job'

export function JobCard({ job }: { job: Job }) {
  const toggleBookmark = useToggleBookmark()
  const location = [job.location_city, job.location_state].filter(Boolean).join(', ')
  const salary = formatSalary(job.salary_min ?? undefined, job.salary_max ?? undefined)

  return (
    <div className="rounded-lg border bg-card p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <Link
              to={`/jobs/${job.id}`}
              className="text-base font-semibold hover:underline truncate"
            >
              {job.title}
            </Link>
            <JobStatusBadge status={job.status} />
            <MatchScoreBadge score={job.match_score} />
            {job.contact_count != null && job.contact_count > 0 && (
              <CompanyContactsBadge count={job.contact_count} />
            )}
          </div>

          <div className="mt-1.5 flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
            <span className="inline-flex items-center gap-1">
              <Building2 className="h-3.5 w-3.5" />
              {job.company}
            </span>
            {location && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {location}
                {Boolean(job.is_remote) && ' (Remote)'}
              </span>
            )}
            {!location && Boolean(job.is_remote) && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                Remote
              </span>
            )}
            {job.date_posted && (
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                {formatDate(job.date_posted)}
              </span>
            )}
          </div>

          <div className="mt-1.5 flex items-center gap-3 text-sm">
            {salary && <span className="font-medium text-green-700 dark:text-green-400">{salary}</span>}
            <span className="text-xs text-muted-foreground capitalize">{job.source}</span>
            {job.job_type && (
              <span className="text-xs text-muted-foreground capitalize">{job.job_type}</span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => toggleBookmark.mutate({ id: job.id, is_bookmarked: !job.is_bookmarked })}
            className="p-1.5 rounded-md hover:bg-accent"
            title={job.is_bookmarked ? 'Remove bookmark' : 'Bookmark'}
          >
            <Bookmark
              className={cn('h-4 w-4', job.is_bookmarked ? 'fill-current text-yellow-500' : 'text-muted-foreground')}
            />
          </button>
          <a
            href={job.job_url}
            target="_blank"
            rel="noopener noreferrer"
            className="p-1.5 rounded-md hover:bg-accent text-muted-foreground"
            title="Open listing"
          >
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>
    </div>
  )
}
