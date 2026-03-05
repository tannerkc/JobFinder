import { Link } from 'react-router-dom'
import { Briefcase, Search, FileText, BarChart3, RefreshCw, ArrowRight, GitBranch, Users, Target } from 'lucide-react'
import { PageWrapper } from '@/components/layout/page-wrapper'
import { ListSkeleton } from '@/components/shared/loading-skeleton'
import { JobCard } from '@/components/jobs/job-card'
import { useJobs } from '@/hooks/use-jobs'
import { useSearchConfigs } from '@/hooks/use-search-configs'
import { useActiveResume } from '@/hooks/use-resumes'
import { useTriggerAllScans } from '@/hooks/use-scans'
import { usePipelineSummary } from '@/hooks/use-timeline'
import { useContacts } from '@/hooks/use-contacts'
import { useSkillsGapReport } from '@/hooks/use-skills-gap'

export default function DashboardPage() {
  const { data: jobsResponse, isLoading: jobsLoading } = useJobs({
    page: 1,
    per_page: 5,
    sort_by: 'date_scraped',
    sort_order: 'desc',
    status: 'new',
  })
  const { data: configsResponse } = useSearchConfigs()
  const { data: resumeResponse } = useActiveResume()
  const triggerAll = useTriggerAllScans()
  const { data: pipelineResponse } = usePipelineSummary()
  const { data: contactsResponse } = useContacts({ page: 1, per_page: 1 })
  const { data: gapResponse } = useSkillsGapReport()

  const jobs = jobsResponse?.data || []
  const totalJobs = jobsResponse?.meta?.total || 0
  const configs = configsResponse?.data || []
  const resume = resumeResponse?.data
  const pipelineStages = pipelineResponse?.data || []
  const totalInPipeline = pipelineStages.reduce((sum, s) => sum + s.count, 0)
  const totalContacts = contactsResponse?.meta?.total || 0
  const topMissingSkills = (gapResponse?.data?.skills_you_lack || []).slice(0, 3)

  return (
    <PageWrapper title="Dashboard" description="Overview of your job search">
      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          icon={<Briefcase className="h-5 w-5" />}
          label="New Jobs"
          value={totalJobs}
          href="/jobs?status=new"
          color="text-blue-600 bg-blue-50 dark:bg-blue-950"
        />
        <StatCard
          icon={<Search className="h-5 w-5" />}
          label="Search Configs"
          value={configs.length}
          href="/search-configs"
          color="text-purple-600 bg-purple-50 dark:bg-purple-950"
        />
        <StatCard
          icon={<FileText className="h-5 w-5" />}
          label="Resume"
          value={resume ? 'Active' : 'None'}
          href="/resume"
          color="text-green-600 bg-green-50 dark:bg-green-950"
        />
        <StatCard
          icon={<GitBranch className="h-5 w-5" />}
          label="In Pipeline"
          value={totalInPipeline}
          href="/pipeline"
          color="text-cyan-600 bg-cyan-50 dark:bg-cyan-950"
        />
        <StatCard
          icon={<Users className="h-5 w-5" />}
          label="Contacts"
          value={totalContacts}
          href="/contacts"
          color="text-teal-600 bg-teal-50 dark:bg-teal-950"
        />
        <StatCard
          icon={<Target className="h-5 w-5" />}
          label="Skills Gap"
          value={topMissingSkills.length > 0 ? `${topMissingSkills.length} to learn` : 'View'}
          href="/skills-gap"
          color="text-orange-600 bg-orange-50 dark:bg-orange-950"
        />
      </div>

      {/* Top missing skills callout */}
      {topMissingSkills.length > 0 && (
        <div className="rounded-lg border bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 p-4 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-amber-800 dark:text-amber-300">Top Skills to Learn</h3>
              <p className="text-sm text-amber-700 dark:text-amber-400 mt-1">
                {topMissingSkills.map((s) => s.skill).join(', ')} — most requested skills you're missing
              </p>
            </div>
            <Link
              to="/skills-gap"
              className="text-xs text-amber-600 hover:text-amber-800 dark:hover:text-amber-300"
            >
              View Full Report <ArrowRight className="h-3 w-3 inline" />
            </Link>
          </div>
        </div>
      )}

      {/* Quick actions */}
      <div className="flex items-center gap-3 mb-6">
        <h2 className="text-lg font-semibold flex-1">Recent Jobs</h2>
        <button
          onClick={() => triggerAll.mutate()}
          disabled={triggerAll.isPending}
          className="inline-flex items-center gap-2 rounded-md text-sm font-medium h-9 px-4 bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${triggerAll.isPending ? 'animate-spin' : ''}`} />
          Scan Now
        </button>
        <Link
          to="/jobs"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          View All <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {jobsLoading ? (
        <ListSkeleton count={3} />
      ) : jobs.length > 0 ? (
        <div className="space-y-3">
          {jobs.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      ) : (
        <div className="rounded-lg border bg-card p-8 text-center">
          <p className="text-muted-foreground">
            No new jobs yet.{' '}
            <Link to="/search-configs" className="text-primary hover:underline">
              Create a search config
            </Link>{' '}
            to get started.
          </p>
        </div>
      )}
    </PageWrapper>
  )
}

function StatCard({
  icon,
  label,
  value,
  href,
  color,
}: {
  icon: React.ReactNode
  label: string
  value: string | number
  href: string
  color: string
}) {
  return (
    <Link to={href} className="rounded-lg border bg-card p-4 hover:shadow-md transition-shadow block">
      <div className="flex items-center gap-3">
        <div className={`rounded-lg p-2 ${color}`}>{icon}</div>
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="text-2xl font-bold">{value}</p>
        </div>
      </div>
    </Link>
  )
}
