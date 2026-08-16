import { useState } from 'react'
import { Plus, Play, Trash2, Clock, Pencil } from 'lucide-react'
import { PageWrapper } from '@/components/layout/page-wrapper'
import { EmptyState } from '@/components/shared/empty-state'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { ListSkeleton } from '@/components/shared/loading-skeleton'
import { SearchConfigForm } from '@/components/search/search-config-form'
import {
  useSearchConfigs, useCreateSearchConfig, useDeleteSearchConfig, useUpdateSearchConfig,
} from '@/hooks/use-search-configs'
import { useTriggerScan, useScanHistory } from '@/hooks/use-scans'
import { formatDate, formatLocationSummary } from '@/lib/utils'
import type { SearchConfig, SearchConfigCreate, ScanHistory } from '@/types/search-config'

export default function SearchConfigsPage() {
  const { data, isLoading } = useSearchConfigs()
  const { data: historyData } = useScanHistory()
  const createConfig = useCreateSearchConfig()
  const updateConfig = useUpdateSearchConfig()
  const deleteConfig = useDeleteSearchConfig()
  const triggerScan = useTriggerScan()
  const [showForm, setShowForm] = useState(false)
  const [editingConfig, setEditingConfig] = useState<SearchConfig | null>(null)
  const [deleteId, setDeleteId] = useState<number | null>(null)
  const [deleteWithJobs, setDeleteWithJobs] = useState(false)

  const configs = data?.data || []
  const history = (historyData?.data || []) as ScanHistory[]

  const handleCreate = (data: SearchConfigCreate) => {
    createConfig.mutate(data, { onSuccess: () => setShowForm(false) })
  }

  const handleEdit = (data: SearchConfigCreate) => {
    if (!editingConfig) return
    updateConfig.mutate({ id: editingConfig.id, ...data }, { onSuccess: () => setEditingConfig(null) })
  }

  return (
    <PageWrapper
      title="Job searches"
      description="Choose the roles and locations JobFinder should check for you"
      actions={
        <button
          onClick={() => { setShowForm(!showForm); setEditingConfig(null) }}
          className="primary-button"
          aria-label="New search"
        >
          <Plus className="h-4 w-4" /> <span className="hidden sm:inline">New search</span>
        </button>
      }
    >
      {showForm && (
        <div className="mb-6 rounded-2xl border bg-card p-5 shadow-sm sm:p-7">
          <p className="section-kicker">Find the right roles</p>
          <h2 className="section-title mb-1">Create a job search</h2>
          <p className="mb-6 text-sm text-muted-foreground">Start with a title and location. You can refine the details later.</p>
          <SearchConfigForm
            onSubmit={handleCreate}
            isLoading={createConfig.isPending}
            onCancel={() => setShowForm(false)}
          />
        </div>
      )}

      {editingConfig && (
        <div className="mb-6 rounded-2xl border bg-card p-5 shadow-sm sm:p-7">
          <p className="section-kicker">Search preferences</p>
          <h2 className="section-title mb-6">Edit {editingConfig.name}</h2>
          <SearchConfigForm
            onSubmit={handleEdit}
            isLoading={updateConfig.isPending}
            onCancel={() => setEditingConfig(null)}
            initialData={{
              ...editingConfig,
              location: editingConfig.location ?? undefined,
              state: editingConfig.state ?? undefined,
              job_type: editingConfig.job_type ?? undefined,
              experience_level: editingConfig.experience_level ?? undefined,
            }}
          />
        </div>
      )}

      {isLoading ? (
        <ListSkeleton count={3} />
      ) : configs.length === 0 && !showForm ? (
        <EmptyState
          icon={<Plus className="h-12 w-12" />}
          title="Tell JobFinder what to look for"
          description="Create one search for each kind of role you want to explore. You can run it immediately or let it repeat on a schedule."
          action={
            <button
              onClick={() => setShowForm(true)}
              className="primary-button"
            >
              <Plus className="h-4 w-4" /> Create your first search
            </button>
          }
        />
      ) : configs.length > 0 ? (
        <div className="space-y-3">
          {configs.map((config) => (
            <div key={config.id} className="rounded-2xl border bg-card p-5 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold">{config.name}</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    "{config.search_term}" in {formatLocationSummary(config.location, config.state)}
                    {Boolean(config.is_remote) && ' (Remote)'}
                  </p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                    <span>Checks {config.sites.split(',').join(', ')}</span>
                    <span>Up to {config.results_wanted} results</span>
                    {config.schedule_interval_hours > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" /> Every {config.schedule_interval_hours}h
                      </span>
                    )}
                    {config.last_scan_at && <span>Last scan: {formatDate(config.last_scan_at)}</span>}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => triggerScan.mutate(config.id)}
                    disabled={triggerScan.isPending}
                    className="inline-flex items-center gap-1 rounded-md text-sm h-8 px-3 border border-input hover:bg-accent disabled:opacity-50"
                  >
                    <Play className="h-3.5 w-3.5" /> Find jobs
                  </button>
                  <button
                    onClick={() => { setEditingConfig(config); setShowForm(false) }}
                    className="p-2 rounded-md hover:bg-accent text-muted-foreground"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setDeleteId(config.id)}
                    className="p-2 rounded-md hover:bg-destructive/10 text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {/* Scan History */}
      {history.length > 0 && (
        <div className="mt-8">
          <h3 className="font-semibold mb-3">Recent search runs</h3>
          <div className="overflow-x-auto rounded-2xl border bg-card">
            <table className="w-full text-sm">
              <thead className="bg-muted">
                <tr>
                  <th className="text-left p-3 font-medium">Search</th>
                  <th className="text-left p-3 font-medium">Type</th>
                  <th className="text-left p-3 font-medium">Status</th>
                  <th className="text-left p-3 font-medium">Found</th>
                  <th className="text-left p-3 font-medium">New</th>
                  <th className="text-left p-3 font-medium">Started</th>
                </tr>
              </thead>
              <tbody>
                {history.slice(0, 10).map((scan) => (
                  <tr key={scan.id} className="border-t">
                    <td className="p-3">#{scan.search_config_id}</td>
                    <td className="p-3 capitalize">{scan.trigger_type}</td>
                    <td className="p-3 capitalize">{scan.status}</td>
                    <td className="p-3">{scan.jobs_found}</td>
                    <td className="p-3">{scan.jobs_new}</td>
                    <td className="p-3">{formatDate(scan.started_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={deleteId !== null}
        title="Delete job search"
        description="This permanently deletes the search and its run history."
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={() => {
          if (deleteId) deleteConfig.mutate({ id: deleteId, cascade: deleteWithJobs })
          setDeleteId(null)
          setDeleteWithJobs(false)
        }}
        onCancel={() => { setDeleteId(null); setDeleteWithJobs(false) }}
      >
        <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
          <input
            type="checkbox"
            checked={deleteWithJobs}
            onChange={(e) => setDeleteWithJobs(e.target.checked)}
            className="rounded border-input"
          />
          Also delete all jobs found by this search
        </label>
      </ConfirmDialog>
    </PageWrapper>
  )
}
