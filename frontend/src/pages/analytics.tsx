import { PageWrapper } from '@/components/layout/page-wrapper'
import { Skeleton } from '@/components/shared/loading-skeleton'
import { useAnalyticsOverview } from '@/hooks/use-analytics'
import { Briefcase, Eye, Send, Bookmark } from 'lucide-react'

export default function AnalyticsPage() {
  const { data, isLoading } = useAnalyticsOverview()
  const stats = data?.data

  if (isLoading) {
    return (
      <PageWrapper title="Analytics">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-lg" />
          ))}
        </div>
      </PageWrapper>
    )
  }

  const byStatus = stats?.by_status || {}
  const bySource = stats?.by_source || {}

  return (
    <PageWrapper title="Analytics" description="Job search statistics and trends">
      {/* Overview cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <AnalyticCard
          icon={<Briefcase className="h-5 w-5" />}
          label="Total Jobs"
          value={stats?.total || 0}
          color="text-blue-600 bg-blue-50 dark:bg-blue-950"
        />
        <AnalyticCard
          icon={<Eye className="h-5 w-5" />}
          label="New"
          value={stats?.new_count || 0}
          color="text-green-600 bg-green-50 dark:bg-green-950"
        />
        <AnalyticCard
          icon={<Send className="h-5 w-5" />}
          label="Applied"
          value={byStatus['applied'] || 0}
          color="text-purple-600 bg-purple-50 dark:bg-purple-950"
        />
        <AnalyticCard
          icon={<Bookmark className="h-5 w-5" />}
          label="Saved"
          value={byStatus['saved'] || 0}
          color="text-orange-600 bg-orange-50 dark:bg-orange-950"
        />
      </div>

      {/* By Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-lg border bg-card p-6">
          <h3 className="font-semibold mb-4">Jobs by Status</h3>
          {Object.keys(byStatus).length > 0 ? (
            <div className="space-y-3">
              {Object.entries(byStatus).map(([status, count]) => (
                <div key={status} className="flex items-center gap-3">
                  <span className="text-sm capitalize w-20">{status}</span>
                  <div className="flex-1 h-4 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${((count as number) / (stats?.total || 1)) * 100}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium w-10 text-right">{count as number}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No data yet.</p>
          )}
        </div>

        <div className="rounded-lg border bg-card p-6">
          <h3 className="font-semibold mb-4">Jobs by Source</h3>
          {Object.keys(bySource).length > 0 ? (
            <div className="space-y-3">
              {Object.entries(bySource).map(([source, count]) => (
                <div key={source} className="flex items-center gap-3">
                  <span className="text-sm capitalize w-20">{source}</span>
                  <div className="flex-1 h-4 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${((count as number) / (stats?.total || 1)) * 100}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium w-10 text-right">{count as number}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No data yet.</p>
          )}
        </div>
      </div>
    </PageWrapper>
  )
}

function AnalyticCard({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode
  label: string
  value: number
  color: string
}) {
  return (
    <div className="rounded-lg border bg-card p-4">
      <div className="flex items-center gap-3">
        <div className={`rounded-lg p-2 ${color}`}>{icon}</div>
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="text-2xl font-bold">{value}</p>
        </div>
      </div>
    </div>
  )
}
