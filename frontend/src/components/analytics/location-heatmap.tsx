import type { LocationStat } from '@/types/analytics'

export function LocationHeatmap({ data }: { data: LocationStat[] }) {
  if (!data.length) {
    return <p className="text-sm text-muted-foreground">No location data yet.</p>
  }

  const max = Math.max(...data.map((d) => d.count), 1)

  return (
    <div className="space-y-2 max-h-64 overflow-y-auto">
      {data.map((loc, i) => {
        const label = [loc.city, loc.state].filter(Boolean).join(', ')
        return (
          <div key={i} className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground w-32 shrink-0 truncate">{label}</span>
            <div className="flex-1 h-4 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: `${(loc.count / max) * 100}%` }}
              />
            </div>
            <span className="text-xs font-medium w-8 text-right">{loc.count}</span>
          </div>
        )
      })}
    </div>
  )
}
