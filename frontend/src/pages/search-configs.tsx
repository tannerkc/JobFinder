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
      title="Search Configs"
      description="Manage your job search profiles"
      actions={
        <button
          onClick={() => { setShowForm(!showForm); setEditingConfig(null) }}
          className="inline-flex items-center gap-2 rounded-md text-sm font-medium h-9 px-4 bg-primary text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" /> New Config
        </button>
      }
    >
      {showForm && (
        <div className="mb-6 rounded-lg border bg-card p-6">
          <h3 className="font-semibold mb-4">Create Search Config</h3>
          <SearchConfigForm
            onSubmit={handleCreate}
            isLoading={createConfig.isPending}
            onCancel={() => setShowForm(false)}
          />
        </div>
      )}

      {editingConfig && (
        <div className="mb-6 rounded-lg border bg-card p-6">
          <h3 className="font-semibold mb-4">Edit Search Config</h3>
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
      ) : configs.length === 0 ? (
        <EmptyState
          icon={<Plus className="h-12 w-12" />}
          title="No search configs"
          description="Create a search config to start finding jobs."
          action={
            <button
              onClick={() => setShowForm(true)}
              className="inline-flex items-center gap-2 rounded-md text-sm font-medium h-9 px-4 bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <Plus className="h-4 w-4" /> Create Config
            </button>
          }
        />
      ) : (
        <div className="space-y-3">
          {configs.map((config) => (
            <div key={config.id} className="rounded-lg border bg-card p-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold">{config.name}</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    "{config.search_term}" in {formatLocationSummary(config.location, config.state)}
                    {config.is_remote && ' (Remote)'}
                  </p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                    <span>Sites: {config.sites}</span>
                    <span>Results: {config.results_wanted}</span>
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
                    <Play className="h-3.5 w-3.5" /> Scan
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
      )}

      {/* Scan History */}
      {history.length > 0 && (
        <div className="mt-8">
          <h3 className="font-semibold mb-3">Recent Scans</h3>
          <div className="rounded-lg border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted">
                <tr>
                  <th className="text-left p-3 font-medium">Config</th>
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
        title="Delete Search Config"
        description="This will permanently delete this search config and its scan history."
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
          Also delete all jobs found by this config
        </label>
      </ConfirmDialog>
    </PageWrapper>
  )
}
