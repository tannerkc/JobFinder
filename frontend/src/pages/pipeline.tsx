import { Link } from 'react-router-dom'
import { GitBranch, ExternalLink } from 'lucide-react'
import { cn } from '@/lib/utils'
import { PageWrapper } from '@/components/layout/page-wrapper'
import { Skeleton } from '@/components/shared/loading-skeleton'
import { usePipelineSummary } from '@/hooks/use-timeline'
import { useJobs } from '@/hooks/use-jobs'
import { PIPELINE_STAGES, PIPELINE_STAGE_LABELS, PIPELINE_STAGE_COLORS } from '@/lib/constants'
import type { PipelineStageSummary } from '@/types/timeline'
import type { Job } from '@/types/job'

function PipelineColumn({
  stage,
  summary,
  jobs,
}: {
  stage: string
  summary: PipelineStageSummary | undefined
  jobs: Job[]
}) {
  const count = summary?.count || 0
  const colorClass = PIPELINE_STAGE_COLORS[stage] || PIPELINE_STAGE_COLORS.applied

  return (
    <div className="flex flex-col min-w-[220px] max-w-[280px]">
      <div className={cn('rounded-t-lg px-3 py-2 flex items-center justify-between', colorClass)}>
        <span className="text-xs font-semibold">{PIPELINE_STAGE_LABELS[stage]}</span>
        <span className="text-xs font-bold">{count}</span>
      </div>
      <div className="flex-1 rounded-b-lg border border-t-0 bg-card p-2 space-y-2 min-h-[200px]">
        {jobs.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-6">No jobs</p>
        ) : (
          jobs.map((job) => (
            <Link
              key={job.id}
              to={`/jobs/${job.id}`}
              className="block rounded-md border bg-background p-2.5 hover:shadow-sm transition-shadow"
            >
              <p className="text-xs font-medium truncate">{job.title}</p>
              <p className="text-[10px] text-muted-foreground truncate mt-0.5">{job.company}</p>
            </Link>
          ))
        )}
      </div>
    </div>
  )
}

export default function PipelinePage() {
  const { data: summaryResponse, isLoading: summaryLoading } = usePipelineSummary()
  const { data: appliedJobs } = useJobs({ page: 1, per_page: 100, status: 'applied', sort_by: 'date_scraped', sort_order: 'desc' })

  const summaries = summaryResponse?.data || []
  const allAppliedJobs = appliedJobs?.data || []

  // Build lookup: stage → summary
  const summaryByStage: Record<string, PipelineStageSummary> = {}
  for (const s of summaries) {
    summaryByStage[s.stage] = s
  }

  // Build lookup: jobId → job (from applied jobs list)
  const jobsById: Record<string, Job> = {}
  for (const j of allAppliedJobs) {
    jobsById[j.id] = j
  }

  // Resolve jobs per column from pipeline summary job_ids
  const getJobsForStage = (stage: string): Job[] => {
    const ids = summaryByStage[stage]?.job_ids || []
    return ids.map((id) => jobsById[id]).filter(Boolean)
  }

  if (summaryLoading) {
    return (
      <PageWrapper title="Applications">
        <div className="flex gap-4 overflow-x-auto pb-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-64 min-w-[220px] rounded-lg" />
          ))}
        </div>
      </PageWrapper>
    )
  }

  return (
    <PageWrapper
      title="Applications"
      description="See where every application stands and what needs a follow-up"
      actions={
        <Link
          to="/jobs?status=applied"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          aria-label="Review applied jobs"
        >
          <span className="hidden sm:inline">Review applied jobs</span> <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      }
    >
      <div className="flex gap-4 overflow-x-auto pb-4">
        {PIPELINE_STAGES.map((stage) => (
          <PipelineColumn
            key={stage}
            stage={stage}
            summary={summaryByStage[stage]}
            jobs={getJobsForStage(stage)}
          />
        ))}
      </div>

      {summaries.length === 0 && (
        <div className="mt-4 rounded-lg border bg-card p-8 text-center">
          <GitBranch className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">
            No applications to track yet. Open a job match, mark it Applied, then add the next interview or follow-up stage.
          </p>
        </div>
      )}
    </PageWrapper>
  )
}
