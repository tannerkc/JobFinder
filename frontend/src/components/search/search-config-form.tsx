import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import type { SearchConfigCreate } from '@/types/search-config'
import { JOB_SOURCES } from '@/lib/constants'
import { LocationSelector } from './location-selector'

interface SearchConfigFormProps {
  onSubmit: (data: SearchConfigCreate) => void
  isLoading: boolean
  onCancel: () => void
  initialData?: Partial<SearchConfigCreate>
}

const sourceLabels: Record<string, string> = {
  indeed: 'Indeed',
  linkedin: 'LinkedIn',
  glassdoor: 'Glassdoor',
  zip_recruiter: 'ZipRecruiter',
}

export function SearchConfigForm({ onSubmit, isLoading, onCancel, initialData }: SearchConfigFormProps) {
  const [form, setForm] = useState<SearchConfigCreate>({
    name: '',
    search_term: '',
    location: '',
    sites: 'indeed,linkedin',
    results_wanted: 120,
    hours_old: 500,
    is_remote: false,
    ...initialData,
  })

  const selectedSites = (form.sites || '').split(',').filter(Boolean)

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    onSubmit({
      ...form,
      location: form.location || undefined,
      state: form.state || undefined,
    })
  }

  const update = (field: string, value: unknown) => {
    setForm((previous) => ({ ...previous, [field]: value }))
  }

  const toggleSite = (site: string) => {
    const next = selectedSites.includes(site)
      ? selectedSites.filter((item) => item !== site)
      : [...selectedSites, site]
    if (next.length > 0) update('sites', next.join(','))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="search-name" className="block text-sm font-bold">Name this search</label>
          <p className="mb-2 mt-0.5 text-xs text-muted-foreground">A short label only you will see.</p>
          <input
            id="search-name"
            required
            value={form.name}
            onChange={(event) => update('name', event.target.value)}
            placeholder="e.g. Remote product roles"
            className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm"
          />
        </div>
        <div>
          <label htmlFor="search-term" className="block text-sm font-bold">Job title or keywords</label>
          <p className="mb-2 mt-0.5 text-xs text-muted-foreground">Use the phrase you would type into a job board.</p>
          <input
            id="search-term"
            required
            value={form.search_term}
            onChange={(event) => update('search_term', event.target.value)}
            placeholder="e.g. Product designer"
            className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm"
          />
        </div>
        <div className="sm:col-span-2">
          <LocationSelector
            location={form.location}
            state={form.state}
            onChange={({ location, state }) => setForm((previous) => ({ ...previous, location, state }))}
          />
        </div>
        <div>
          <label htmlFor="experience-level" className="mb-2 block text-sm font-bold">Experience level</label>
          <select
            id="experience-level"
            value={form.experience_level ?? ''}
            onChange={(event) => update('experience_level', event.target.value || undefined)}
            className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm"
          >
            <option value="">Any experience level</option>
            <option value="entry level">Entry level</option>
            <option value="mid level">Mid level</option>
            <option value="senior">Senior</option>
            <option value="executive">Executive</option>
            <option value="internship">Internship</option>
          </select>
        </div>
        <label className="flex min-h-11 items-center gap-3 self-end rounded-xl border border-input bg-background px-4 text-sm font-semibold">
          <input
            type="checkbox"
            checked={form.is_remote}
            onChange={(event) => update('is_remote', event.target.checked)}
            className="h-4 w-4 rounded border-input text-primary"
          />
          Only show remote roles
        </label>
      </div>

      <details className="group rounded-2xl border bg-muted/25 p-4">
        <summary className="flex list-none items-center justify-between text-sm font-bold">
          Advanced options
          <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform group-open:rotate-180" />
        </summary>
        <p className="mt-1 text-xs text-muted-foreground">The defaults work well for most searches.</p>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <fieldset className="sm:col-span-2">
            <legend className="mb-2 text-sm font-bold">Job sites</legend>
            <div className="flex flex-wrap gap-2">
              {JOB_SOURCES.map((site) => (
                <label key={site} className="flex items-center gap-2 rounded-lg border bg-background px-3 py-2 text-sm">
                  <input
                    type="checkbox"
                    checked={selectedSites.includes(site)}
                    onChange={() => toggleSite(site)}
                    className="rounded border-input"
                  />
                  {sourceLabels[site]}
                </label>
              ))}
            </div>
          </fieldset>
          <div>
            <label htmlFor="results-wanted" className="mb-2 block text-sm font-bold">Maximum results</label>
            <input
              id="results-wanted"
              type="number"
              min={1}
              value={form.results_wanted}
              onChange={(event) => update('results_wanted', Number(event.target.value))}
              className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="job-age" className="mb-2 block text-sm font-bold">Posted within (hours)</label>
            <input
              id="job-age"
              type="number"
              min={1}
              value={form.hours_old}
              onChange={(event) => update('hours_old', Number(event.target.value))}
              className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
            />
          </div>
        </div>
      </details>

      <div className="flex flex-col-reverse justify-end gap-2 border-t pt-5 sm:flex-row">
        <button type="button" onClick={onCancel} className="secondary-button">Cancel</button>
        <button
          type="submit"
          disabled={isLoading || !form.name || !form.search_term}
          className="primary-button"
        >
          {isLoading ? (initialData ? 'Saving changes…' : 'Creating search…') : (initialData ? 'Save changes' : 'Create search')}
        </button>
      </div>
    </form>
  )
}
