import type { TrendPoint } from '@/types/analytics'

export function JobsOverTimeChart({ data }: { data: TrendPoint[] }) {
  if (!data.length) {
    return <p className="text-sm text-muted-foreground">No trend data yet.</p>
  }

  const max = Math.max(...data.map((d) => d.count), 1)

  return (
    <div className="space-y-2">
      {data
        .slice()
        .reverse()
        .map((point) => (
          <div key={point.date} className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground w-20 shrink-0">{point.date}</span>
            <div className="flex-1 h-4 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${(point.count / max) * 100}%` }}
              />
            </div>
            <span className="text-xs font-medium w-8 text-right">{point.count}</span>
          </div>
        ))}
    </div>
  )
}
