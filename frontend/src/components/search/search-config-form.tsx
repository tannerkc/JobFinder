import { useState } from 'react'
import type { SearchConfigCreate } from '@/types/search-config'
import { LocationSelector } from './location-selector'

interface SearchConfigFormProps {
  onSubmit: (data: SearchConfigCreate) => void
  isLoading: boolean
  onCancel: () => void
  initialData?: Partial<SearchConfigCreate>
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({
      ...form,
      location: form.location || undefined,
      state: form.state || undefined,
    })
  }

  const update = (field: string, value: unknown) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Name</label>
          <input
            required
            value={form.name}
            onChange={(e) => update('name', e.target.value)}
            placeholder="e.g. Frontend Jobs Austin"
            className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Search Term</label>
          <input
            required
            value={form.search_term}
            onChange={(e) => update('search_term', e.target.value)}
            placeholder="e.g. Software Engineer"
            className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
          />
        </div>
        <div className="sm:col-span-2">
          <LocationSelector
            location={form.location}
            state={form.state}
            onChange={({ location, state }) => {
              setForm((prev) => ({ ...prev, location, state }))
            }}
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Experience Level</label>
          <select
            value={form.experience_level ?? ''}
            onChange={(e) => update('experience_level', e.target.value || undefined)}
            className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
          >
            <option value="">Any Level</option>
            <option value="entry level">Entry Level</option>
            <option value="mid level">Mid Level</option>
            <option value="senior">Senior</option>
            <option value="executive">Executive</option>
            <option value="internship">Internship</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Sites</label>
          <input
            value={form.sites}
            onChange={(e) => update('sites', e.target.value)}
            placeholder="indeed,linkedin"
            className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Results Wanted</label>
          <input
            type="number"
            min={1}
            value={form.results_wanted}
            onChange={(e) => update('results_wanted', Number(e.target.value))}
            className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Max Age (hours)</label>
          <input
            type="number"
            min={1}
            value={form.hours_old}
            onChange={(e) => update('hours_old', Number(e.target.value))}
            className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
          />
        </div>
      </div>

      <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
        <input
          type="checkbox"
          checked={form.is_remote}
          onChange={(e) => update('is_remote', e.target.checked)}
          className="rounded border-input"
        />
        Remote only
      </label>

      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md h-9 px-4 text-sm border border-input hover:bg-accent"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isLoading || !form.name || !form.search_term}
          className="rounded-md h-9 px-4 text-sm bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
        >
          {isLoading ? (initialData ? 'Updating...' : 'Creating...') : (initialData ? 'Update' : 'Create')}
        </button>
      </div>
    </form>
  )
}
