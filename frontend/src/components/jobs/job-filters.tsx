import { Search, X } from 'lucide-react'
import { JOB_STATUSES, US_STATES, JOB_SOURCES } from '@/lib/constants'
import type { JobFilters as FilterState } from '@/types/job'

interface JobFiltersProps {
  filters: FilterState
  onChange: (filters: Partial<FilterState>) => void
}

export function JobFilters({ filters, onChange }: JobFiltersProps) {
  const hasActiveFilters =
    filters.status || filters.state || filters.source || filters.is_remote !== undefined || filters.search || filters.bookmarked

  return (
    <div className="space-y-3">
      {/* Search bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search jobs..."
          value={filters.search || ''}
          onChange={(e) => onChange({ search: e.target.value || undefined, page: 1 })}
          className="w-full h-9 rounded-md border border-input bg-background pl-9 pr-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {/* Filter row */}
      <div className="flex items-center gap-2 flex-wrap">
        <select
          value={filters.status || ''}
          onChange={(e) => onChange({ status: e.target.value || undefined, page: 1 })}
          className="h-9 rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="">All Statuses</option>
          {JOB_STATUSES.map((s) => (
            <option key={s} value={s} className="capitalize">{s}</option>
          ))}
        </select>

        <select
          value={filters.state || ''}
          onChange={(e) => onChange({ state: e.target.value || undefined, page: 1 })}
          className="h-9 rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="">All States</option>
          {US_STATES.map((s) => (
            <option key={s.code} value={s.code}>{s.code} - {s.name}</option>
          ))}
        </select>

        <select
          value={filters.source || ''}
          onChange={(e) => onChange({ source: e.target.value || undefined, page: 1 })}
          className="h-9 rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="">All Sources</option>
          {JOB_SOURCES.map((s) => (
            <option key={s} value={s} className="capitalize">{s}</option>
          ))}
        </select>

        <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={filters.is_remote === true}
            onChange={(e) => onChange({ is_remote: e.target.checked ? true : undefined, page: 1 })}
            className="rounded border-input"
          />
          Remote Only
        </label>

        <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={filters.bookmarked === true}
            onChange={(e) => onChange({ bookmarked: e.target.checked ? true : undefined, page: 1 })}
            className="rounded border-input"
          />
          Bookmarked
        </label>

        {/* Sort */}
        <select
          value={`${filters.sort_by}:${filters.sort_order}`}
          onChange={(e) => {
            const [sort_by, sort_order] = e.target.value.split(':')
            onChange({ sort_by, sort_order })
          }}
          className="h-9 rounded-md border border-input bg-background px-3 text-sm ml-auto"
        >
          <option value="date_scraped:desc">Newest First</option>
          <option value="date_scraped:asc">Oldest First</option>
          <option value="match_score:desc">Best Match</option>
          <option value="salary_max:desc">Highest Salary</option>
          <option value="title:asc">Title A-Z</option>
          <option value="company:asc">Company A-Z</option>
        </select>

        {hasActiveFilters && (
          <button
            onClick={() =>
              onChange({
                status: undefined,
                state: undefined,
                source: undefined,
                is_remote: undefined,
                search: undefined,
                bookmarked: undefined,
                page: 1,
              })
            }
            className="inline-flex items-center gap-1 h-9 px-3 rounded-md text-sm text-muted-foreground hover:bg-accent"
          >
            <X className="h-3.5 w-3.5" />
            Clear
          </button>
        )}
      </div>
    </div>
  )
}
