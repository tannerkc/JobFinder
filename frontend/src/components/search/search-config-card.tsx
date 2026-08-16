import { Play, Clock, Trash2 } from 'lucide-react'
import { formatDate, formatLocationSummary } from '@/lib/utils'
import type { SearchConfig } from '@/types/search-config'

interface SearchConfigCardProps {
  config: SearchConfig
  onScan: (id: number) => void
  onDelete: (id: number) => void
  scanPending: boolean
}

export function SearchConfigCard({ config, onScan, onDelete, scanPending }: SearchConfigCardProps) {
  return (
    <div className="rounded-lg border bg-card p-4">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-semibold">{config.name}</h3>
          <p className="text-sm text-muted-foreground mt-1">
            "{config.search_term}" in {formatLocationSummary(config.location, config.state)}
            {Boolean(config.is_remote) && ' (Remote)'}
          </p>
          <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
            <span>Sites: {config.sites}</span>
            {config.schedule_interval_hours > 0 && (
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3 w-3" /> Every {config.schedule_interval_hours}h
              </span>
            )}
            {config.last_scan_at && <span>Last: {formatDate(config.last_scan_at)}</span>}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onScan(config.id)}
            disabled={scanPending}
            className="inline-flex items-center gap-1 rounded-md text-sm h-8 px-3 border border-input hover:bg-accent disabled:opacity-50"
          >
            <Play className="h-3.5 w-3.5" /> Scan
          </button>
          <button
            onClick={() => onDelete(config.id)}
            className="p-2 rounded-md hover:bg-destructive/10 text-destructive"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
