import { useState } from 'react'
import { Plus } from 'lucide-react'
import { PIPELINE_STAGES, PIPELINE_STAGE_LABELS } from '@/lib/constants'
import { useAddStage } from '@/hooks/use-timeline'

export function AddStageForm({ jobId }: { jobId: string }) {
  const [open, setOpen] = useState(false)
  const [stage, setStage] = useState('')
  const [notes, setNotes] = useState('')
  const [contactName, setContactName] = useState('')
  const [contactEmail, setContactEmail] = useState('')
  const addStage = useAddStage()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!stage) return
    addStage.mutate(
      {
        jobId,
        stage,
        notes: notes || undefined,
        contact_name: contactName || undefined,
        contact_email: contactEmail || undefined,
      },
      { onSuccess: () => { setOpen(false); setStage(''); setNotes(''); setContactName(''); setContactEmail('') } },
    )
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-md text-sm font-medium h-8 px-3 border border-dashed border-input hover:bg-accent text-muted-foreground"
      >
        <Plus className="h-3.5 w-3.5" /> Add Stage
      </button>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-lg border bg-card p-4 space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-medium text-muted-foreground">Stage</label>
          <select
            value={stage}
            onChange={(e) => setStage(e.target.value)}
            className="mt-1 w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
          >
            <option value="">Select stage...</option>
            {PIPELINE_STAGES.map((s) => (
              <option key={s} value={s}>
                {PIPELINE_STAGE_LABELS[s]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs font-medium text-muted-foreground">Contact Name</label>
          <input
            type="text"
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            placeholder="Optional"
            className="mt-1 w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
          />
        </div>
      </div>
      <div>
        <label className="text-xs font-medium text-muted-foreground">Contact Email</label>
        <input
          type="email"
          value={contactEmail}
          onChange={(e) => setContactEmail(e.target.value)}
          placeholder="Optional"
          className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm mt-1"
        />
      </div>
      <div>
        <label className="text-xs font-medium text-muted-foreground">Notes</label>
        <input
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Optional notes about this stage"
          className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm mt-1"
        />
      </div>
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={!stage || addStage.isPending}
          className="inline-flex items-center rounded-md text-sm font-medium h-8 px-3 bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
        >
          {addStage.isPending ? 'Adding...' : 'Add Stage'}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="inline-flex items-center rounded-md text-sm font-medium h-8 px-3 border border-input hover:bg-accent"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}
