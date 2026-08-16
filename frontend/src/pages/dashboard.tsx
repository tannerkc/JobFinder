import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BarChart3,
  BriefcaseBusiness,
  Check,
  Circle,
  FileText,
  GitBranch,
  Lightbulb,
  Radar,
  Search,
  Target,
  Users,
} from 'lucide-react'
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
import { useProfileStore } from '@/stores/profile-store'
import { cn } from '@/lib/utils'

const routeSteps = [
  { label: 'Resume', description: 'Set your matching target', href: '/resume', icon: FileText },
  { label: 'Search', description: 'Choose roles and locations', href: '/search-configs', icon: Search },
  { label: 'Matches', description: 'Review the best roles', href: '/jobs', icon: BriefcaseBusiness },
  { label: 'Applications', description: 'Track every next step', href: '/pipeline', icon: GitBranch },
  { label: 'Progress', description: 'Learn what is working', href: '/analytics', icon: BarChart3 },
]

export default function DashboardPage() {
  const { data: jobsResponse, isLoading: jobsLoading } = useJobs({
    page: 1,
    per_page: 5,
    sort_by: 'date_scraped',
    sort_order: 'desc',
  })
  const { data: configsResponse } = useSearchConfigs()
  const { data: resumeResponse } = useActiveResume()
  const triggerAll = useTriggerAllScans()
  const { data: pipelineResponse } = usePipelineSummary()
  const { data: contactsResponse } = useContacts({ page: 1, per_page: 1 })
  const { data: gapResponse } = useSkillsGapReport()
  const profiles = useProfileStore((s) => s.profiles)
  const activeProfileId = useProfileStore((s) => s.activeProfileId)

  const jobs = jobsResponse?.data || []
  const totalJobs = jobsResponse?.meta?.total || 0
  const configs = configsResponse?.data || []
  const resume = resumeResponse?.data
  const pipelineStages = pipelineResponse?.data || []
  const totalInPipeline = pipelineStages.reduce((sum, stage) => sum + stage.count, 0)
  const totalContacts = contactsResponse?.meta?.total || 0
  const topMissingSkills = (gapResponse?.data?.skills_you_lack || []).slice(0, 3)
  const activeProfile = profiles.find((profile) => profile.id === activeProfileId) ?? profiles[0]

  const completed = [Boolean(resume), configs.length > 0, totalJobs > 0, totalInPipeline > 0, false]
  const currentStep = completed.slice(0, 4).findIndex((isComplete) => !isComplete)
  const activeStep = currentStep === -1 ? 4 : currentStep

  const nextAction = !resume
    ? { title: 'Upload your resume', detail: 'This gives every job a useful match score.', href: '/resume', label: 'Add your resume' }
    : configs.length === 0
      ? { title: 'Create your first job search', detail: 'Tell JobFinder which role and location to look for.', href: '/search-configs', label: 'Create a search' }
      : totalJobs === 0
        ? { title: 'Find your first matches', detail: 'Your search is ready. Run it now to bring in roles.', href: null, label: 'Find jobs now' }
        : totalInPipeline === 0
          ? { title: 'Review your strongest matches', detail: 'Save promising roles or mark the ones you apply to.', href: '/jobs?sort_by=match_score&sort_order=desc', label: 'Review matches' }
          : { title: 'Check your active applications', detail: 'Keep interview stages and follow-ups current.', href: '/pipeline', label: 'Open applications' }

  return (
    <PageWrapper title="Overview" description="One clear place to see what matters and what to do next">
      <div className="mx-auto max-w-[1440px] space-y-8">
        <section className="dashboard-hero relative overflow-hidden rounded-[28px] p-6 text-white shadow-xl shadow-slate-950/10 sm:p-8 lg:p-10">
          <div className="hero-orbit hero-orbit-one" />
          <div className="hero-orbit hero-orbit-two" />
          <div className="relative grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <div className="max-w-2xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/60">
                {activeProfile?.name ? `${activeProfile.name} · ` : ''}Your next best action
              </p>
              <h2 className="mt-4 text-4xl font-extrabold leading-[1.02] tracking-[-0.045em] sm:text-5xl">
                {nextAction.title}
              </h2>
              <p className="mt-4 max-w-lg text-base leading-7 text-white/72">{nextAction.detail}</p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                {nextAction.href ? (
                  <Link to={nextAction.href} className="inline-flex h-11 items-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-slate-950 transition-transform hover:-translate-y-0.5">
                    {nextAction.label} <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <button
                    onClick={() => triggerAll.mutate()}
                    disabled={triggerAll.isPending}
                    className="inline-flex h-11 items-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-slate-950 transition-transform hover:-translate-y-0.5 disabled:opacity-60"
                  >
                    <Radar className={cn('h-4 w-4', triggerAll.isPending && 'animate-spin')} />
                    {triggerAll.isPending ? 'Finding jobs…' : nextAction.label}
                  </button>
                )}
                <span className="text-sm font-medium text-white/55">Step {activeStep + 1} of 5</span>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur-sm sm:p-5">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold">Your job-search route</p>
                  <p className="mt-0.5 text-xs text-white/55">Follow the highlighted stop</p>
                </div>
                <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-bold">
                  {completed.filter(Boolean).length}/4 ready
                </span>
              </div>
              <div className="space-y-1">
                {routeSteps.map(({ label, href, icon: Icon }, index) => {
                  const isComplete = completed[index]
                  const isActive = index === activeStep
                  return (
                    <Link key={label} to={href} className={cn(
                      'group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors',
                      isActive ? 'bg-white text-slate-950 shadow-sm' : 'text-white/65 hover:bg-white/10 hover:text-white',
                    )}>
                      <span className={cn(
                        'grid h-7 w-7 shrink-0 place-items-center rounded-full border',
                        isComplete && 'border-mint bg-mint text-slate-950',
                        isActive && !isComplete && 'border-primary bg-primary text-white',
                        !isComplete && !isActive && 'border-white/15',
                      )}>
                        {isComplete ? <Check className="h-3.5 w-3.5" /> : <Icon className="h-3.5 w-3.5" />}
                      </span>
                      <span className="text-sm font-bold">{label}</span>
                      {isActive && <ArrowRight className="ml-auto h-4 w-4" />}
                    </Link>
                  )
                })}
              </div>
            </div>
          </div>
        </section>

        <section>
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <p className="section-kicker">At a glance</p>
              <h2 className="section-title">Your search, without the noise</h2>
            </div>
            <Link to="/analytics" className="text-link hidden sm:inline-flex">See all progress <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <SnapshotCard icon={<BriefcaseBusiness className="h-5 w-5" />} value={totalJobs} label="jobs ready to review" href="/jobs" />
            <SnapshotCard icon={<GitBranch className="h-5 w-5" />} value={totalInPipeline} label="active application steps" href="/pipeline" />
            <SnapshotCard icon={<Users className="h-5 w-5" />} value={totalContacts} label="people in your network" href="/contacts" />
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(300px,0.7fr)]">
          <div className="min-w-0">
            <div className="mb-4 flex items-end justify-between gap-4">
              <div>
                <p className="section-kicker">Fresh opportunities</p>
                <h2 className="section-title">Recently found jobs</h2>
              </div>
              <Link to="/jobs" className="text-link">Review all <ArrowRight className="h-4 w-4" /></Link>
            </div>
            {jobsLoading ? (
              <ListSkeleton count={3} />
            ) : jobs.length > 0 ? (
              <div className="space-y-3">
                {jobs.map((job) => <JobCard key={job.id} job={job} />)}
              </div>
            ) : (
              <div className="empty-panel">
                <div className="empty-icon"><Radar className="h-6 w-6" /></div>
                <h3 className="text-lg font-bold">Your matches will appear here</h3>
                <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                  {configs.length === 0 ? 'Create a job search first, then JobFinder can bring roles into one review queue.' : 'Your search is ready. Run it to find the first set of roles.'}
                </p>
                {configs.length === 0 ? (
                  <Link to="/search-configs" className="primary-button mt-5">Create a search <ArrowRight className="h-4 w-4" /></Link>
                ) : (
                  <button onClick={() => triggerAll.mutate()} className="primary-button mt-5"><Radar className="h-4 w-4" /> Find jobs now</button>
                )}
              </div>
            )}
          </div>

          <aside className="space-y-4">
            <div className="rounded-2xl border bg-card p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                  <Lightbulb className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold">A useful rule of thumb</p>
                  <p className="text-xs text-muted-foreground">Match scores help you prioritize</p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-6 text-muted-foreground">
                Start with high matches, then read the role yourself. A score can find overlap; it cannot decide whether a team is right for you.
              </p>
            </div>

            <div className="rounded-2xl border bg-card p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold">Skills showing up often</p>
                  <p className="text-xs text-muted-foreground">Based on jobs you found</p>
                </div>
                <Target className="h-5 w-5 text-primary" />
              </div>
              {topMissingSkills.length > 0 ? (
                <div className="mt-4 space-y-2">
                  {topMissingSkills.map((skill, index) => (
                    <Link key={skill.skill} to="/skills-gap" className="flex items-center gap-3 rounded-xl bg-muted/60 px-3 py-2.5 hover:bg-muted">
                      <span className="grid h-6 w-6 place-items-center rounded-full bg-card text-xs font-extrabold text-primary shadow-sm">{index + 1}</span>
                      <span className="min-w-0 flex-1 truncate text-sm font-semibold">{skill.skill}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="mt-4 flex gap-3 rounded-xl bg-muted/50 p-3">
                  <Circle className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                  <p className="text-xs leading-5 text-muted-foreground">Skill insights appear after you upload a resume and analyze some jobs.</p>
                </div>
              )}
              <Link to="/skills-gap" className="text-link mt-4">Open skill insights <ArrowRight className="h-3.5 w-3.5" /></Link>
            </div>
          </aside>
        </section>
      </div>
    </PageWrapper>
  )
}

function SnapshotCard({ icon, value, label, href }: { icon: React.ReactNode; value: number; label: string; href: string }) {
  return (
    <Link to={href} className="group flex items-center gap-4 rounded-2xl border bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-md">
      <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">{icon}</div>
      <div>
        <p className="text-2xl font-extrabold tracking-tight">{value}</p>
        <p className="text-sm text-muted-foreground">{label}</p>
      </div>
      <ArrowRight className="ml-auto h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
    </Link>
  )
}
