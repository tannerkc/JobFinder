import { JOB_STATUS_COLORS } from '@/lib/constants'
import { cn } from '@/lib/utils'

export function StatusDistribution({ data, total }: { data: Record<string, number>; total: number }) {
  if (!total) return <p className="text-sm text-muted-foreground">No data yet.</p>

  return (
    <div className="space-y-3">
      {Object.entries(data).map(([status, count]) => (
        <div key={status} className="flex items-center gap-3">
          <span className={cn('text-xs font-medium capitalize px-2 py-0.5 rounded-full w-20 text-center', JOB_STATUS_COLORS[status])}>
            {status}
          </span>
          <div className="flex-1 h-4 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full bg-primary"
              style={{ width: `${(count / total) * 100}%` }}
            />
          </div>
          <span className="text-sm font-medium w-10 text-right">{count}</span>
        </div>
      ))}
    </div>
  )
}
