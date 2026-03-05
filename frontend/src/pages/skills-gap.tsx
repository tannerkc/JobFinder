import { useState } from 'react'
import { Target, RefreshCw } from 'lucide-react'
import { PageWrapper } from '@/components/layout/page-wrapper'
import { Skeleton } from '@/components/shared/loading-skeleton'
import { SkillDemandBar } from '@/components/skills-gap/skill-demand-bar'
import { GapInsightCard } from '@/components/skills-gap/gap-insight-card'
import { useSkillsGapReport, useTriggerSkillExtraction } from '@/hooks/use-skills-gap'
import { useSearchConfigs } from '@/hooks/use-search-configs'

export default function SkillsGapPage() {
  const [configId, setConfigId] = useState<number | undefined>(undefined)
  const { data: configsResponse } = useSearchConfigs()
  const { data: reportResponse, isLoading } = useSkillsGapReport(configId)
  const triggerExtraction = useTriggerSkillExtraction()

  const configs = configsResponse?.data || []
  const report = reportResponse?.data

  // Select top 3 lacking skills with highest percentage as insights
  const topInsights = (report?.skills_you_lack || []).slice(0, 3)

  return (
    <PageWrapper
      title="Skills Gap Analysis"
      description="Compare your resume skills against job market demand"
      actions={
        <button
          onClick={() => triggerExtraction.mutate(configId)}
          disabled={triggerExtraction.isPending}
          className="inline-flex items-center gap-2 rounded-md text-sm font-medium h-9 px-4 bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${triggerExtraction.isPending ? 'animate-spin' : ''}`} />
          Extract Skills
        </button>
      }
    >
      {/* Config selector */}
      <div className="flex items-center gap-3 mb-6">
        <label className="text-sm font-medium text-muted-foreground">Filter by search config:</label>
        <select
          value={configId || ''}
          onChange={(e) => setConfigId(e.target.value ? Number(e.target.value) : undefined)}
          className="h-9 rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="">All configs</option>
          {configs.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-24 w-full" />
          <div className="grid grid-cols-2 gap-6">
            <Skeleton className="h-64" />
            <Skeleton className="h-64" />
          </div>
        </div>
      ) : !report || report.total_jobs === 0 ? (
        <div className="rounded-lg border bg-card p-8 text-center">
          <Target className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">
            No skills data yet. Upload a resume, scan for jobs, then click "Extract Skills" to analyze the market.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Summary cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-lg border bg-card p-4 text-center">
              <p className="text-sm text-muted-foreground">Jobs Analyzed</p>
              <p className="text-2xl font-bold">{report.total_jobs}</p>
            </div>
            <div className="rounded-lg border bg-card p-4 text-center">
              <p className="text-sm text-muted-foreground">Skills Coverage</p>
              <p className="text-2xl font-bold text-green-600">{report.coverage_percentage}%</p>
            </div>
            <div className="rounded-lg border bg-card p-4 text-center">
              <p className="text-sm text-muted-foreground">Skills to Learn</p>
              <p className="text-2xl font-bold text-red-500">{report.skills_you_lack.length}</p>
            </div>
          </div>

          {/* Insights */}
          <GapInsightCard insights={topInsights} />

          {/* Two-column skills display */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Skills you have */}
            <div className="rounded-lg border bg-card p-6">
              <h3 className="font-semibold mb-4 text-green-700 dark:text-green-400">
                Skills You Have ({report.skills_you_have.length})
              </h3>
              {report.skills_you_have.length > 0 ? (
                <div className="space-y-2">
                  {report.skills_you_have.map((s) => (
                    <SkillDemandBar
                      key={s.skill}
                      skill={s.skill}
                      percentage={s.percentage}
                      jobCount={s.job_count}
                      have={true}
                    />
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No matching skills found in your resume.</p>
              )}
            </div>

            {/* Skills you lack */}
            <div className="rounded-lg border bg-card p-6">
              <h3 className="font-semibold mb-4 text-red-600 dark:text-red-400">
                Skills to Learn ({report.skills_you_lack.length})
              </h3>
              {report.skills_you_lack.length > 0 ? (
                <div className="space-y-2">
                  {report.skills_you_lack.map((s) => (
                    <SkillDemandBar
                      key={s.skill}
                      skill={s.skill}
                      percentage={s.percentage}
                      jobCount={s.job_count}
                      have={false}
                    />
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">You have all the in-demand skills!</p>
              )}
            </div>
          </div>
        </div>
      )}
    </PageWrapper>
  )
}
