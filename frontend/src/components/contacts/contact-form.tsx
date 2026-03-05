import { useState } from 'react'
import { RELATIONSHIP_TYPES } from '@/lib/constants'
import type { ContactCreate } from '@/types/contact'

interface ContactFormProps {
  onSubmit: (data: ContactCreate) => void
  isLoading: boolean
  onCancel: () => void
  initial?: Partial<ContactCreate>
}

export function ContactForm({ onSubmit, isLoading, onCancel, initial }: ContactFormProps) {
  const [form, setForm] = useState<ContactCreate>({
    name: initial?.name || '',
    company: initial?.company || '',
    title: initial?.title || '',
    email: initial?.email || '',
    linkedin_url: initial?.linkedin_url || '',
    relationship: initial?.relationship || 'colleague',
    notes: initial?.notes || '',
  })

  const update = (field: keyof ContactCreate, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }))

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name || !form.company) return
    onSubmit(form)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-medium text-muted-foreground">Name *</label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => update('name', e.target.value)}
            className="mt-1 w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
            required
          />
        </div>
        <div>
          <label className="text-xs font-medium text-muted-foreground">Company *</label>
          <input
            type="text"
            value={form.company}
            onChange={(e) => update('company', e.target.value)}
            className="mt-1 w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-medium text-muted-foreground">Title</label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => update('title', e.target.value)}
            placeholder="e.g. Senior Engineer"
            className="mt-1 w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-muted-foreground">Relationship</label>
          <select
            value={form.relationship}
            onChange={(e) => update('relationship', e.target.value)}
            className="mt-1 w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
          >
            {RELATIONSHIP_TYPES.map((r) => (
              <option key={r.value} value={r.value}>{r.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-medium text-muted-foreground">Email</label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => update('email', e.target.value)}
            className="mt-1 w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-muted-foreground">LinkedIn URL</label>
          <input
            type="url"
            value={form.linkedin_url}
            onChange={(e) => update('linkedin_url', e.target.value)}
            className="mt-1 w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
          />
        </div>
      </div>

      <div>
        <label className="text-xs font-medium text-muted-foreground">Notes</label>
        <textarea
          value={form.notes}
          onChange={(e) => update('notes', e.target.value)}
          rows={2}
          className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm resize-none"
        />
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={!form.name || !form.company || isLoading}
          className="inline-flex items-center rounded-md text-sm font-medium h-9 px-4 bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
        >
          {isLoading ? 'Saving...' : 'Save Contact'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center rounded-md text-sm font-medium h-9 px-4 border border-input hover:bg-accent"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}
