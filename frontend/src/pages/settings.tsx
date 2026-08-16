import { useState } from 'react'
import { Moon, Sun, Pencil, Trash2, Plus, Check, X } from 'lucide-react'
import { PageWrapper } from '@/components/layout/page-wrapper'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { useUIStore } from '@/stores/ui-store'
import { useProfileStore } from '@/stores/profile-store'
import { useCreateProfile, useUpdateProfile, useDeleteProfile } from '@/hooks/use-profiles'
import type { Profile } from '@/types/profile'

const PROFILE_COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#ef4444',
  '#f97316', '#eab308', '#22c55e', '#14b8a6', '#3b82f6',
]

function ProfileRow({
  profile,
  isOnly,
  otherProfiles,
}: {
  profile: Profile
  isOnly: boolean
  otherProfiles: Profile[]
}) {
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(profile.name)
  const [color, setColor] = useState(profile.color)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [reassignTo, setReassignTo] = useState<number | undefined>(
    otherProfiles[0]?.id,
  )
  const [deleteMode, setDeleteMode] = useState<'reassign' | 'orphan'>('reassign')

  const updateProfile = useUpdateProfile()
  const deleteProfile = useDeleteProfile()

  function handleSave() {
    updateProfile.mutate({ id: profile.id, name, color })
    setEditing(false)
  }

  function handleCancel() {
    setName(profile.name)
    setColor(profile.color)
    setEditing(false)
  }

  function handleDelete() {
    deleteProfile.mutate({
      id: profile.id,
      reassign_to: deleteMode === 'reassign' ? reassignTo : undefined,
    })
    setDeleteOpen(false)
  }

  return (
    <div className="flex items-center gap-3 py-3 border-b last:border-0">
      {editing ? (
        <>
          <div className="flex gap-1.5">
            {PROFILE_COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                className="h-5 w-5 rounded-full ring-offset-background transition-all"
                style={{ backgroundColor: c, outline: color === c ? `2px solid ${c}` : 'none', outlineOffset: 2 }}
              />
            ))}
          </div>
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleSave(); if (e.key === 'Escape') handleCancel() }}
            className="flex-1 rounded border border-input bg-background px-2 py-1 text-sm"
          />
          <button onClick={handleSave} className="p-1 rounded hover:bg-accent text-green-600">
            <Check className="h-4 w-4" />
          </button>
          <button onClick={handleCancel} className="p-1 rounded hover:bg-accent text-muted-foreground">
            <X className="h-4 w-4" />
          </button>
        </>
      ) : (
        <>
          <span className="h-4 w-4 shrink-0 rounded-full" style={{ backgroundColor: profile.color }} />
          <span className="flex-1 text-sm font-medium">{profile.name}</span>
          <button onClick={() => setEditing(true)} className="p-1.5 rounded hover:bg-accent text-muted-foreground">
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => setDeleteOpen(true)}
            disabled={isOnly}
            className="p-1.5 rounded hover:bg-accent text-muted-foreground disabled:opacity-30 disabled:cursor-not-allowed"
            title={isOnly ? 'Cannot delete the last profile' : 'Delete profile'}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </>
      )}

      <ConfirmDialog
        open={deleteOpen}
        title={`Delete "${profile.name}"`}
        description="Choose what happens to jobs and search configs in this profile:"
        confirmLabel="Delete Profile"
        variant="destructive"
        onConfirm={handleDelete}
        onCancel={() => setDeleteOpen(false)}
      >
        <div className="space-y-3">
          {otherProfiles.length > 0 && (
            <label className="flex items-start gap-2 cursor-pointer">
              <input
                type="radio"
                checked={deleteMode === 'reassign'}
                onChange={() => setDeleteMode('reassign')}
                className="mt-0.5"
              />
              <div className="flex-1">
                <span className="text-sm font-medium">Reassign data to:</span>
                <select
                  value={reassignTo}
                  onChange={(e) => setReassignTo(Number(e.target.value))}
                  onClick={() => setDeleteMode('reassign')}
                  className="mt-1 block w-full rounded border border-input bg-background px-2 py-1 text-sm"
                >
                  {otherProfiles.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
            </label>
          )}
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              checked={deleteMode === 'orphan'}
              onChange={() => setDeleteMode('orphan')}
            />
            <span className="text-sm">Leave data unassigned (hidden from all profiles)</span>
          </label>
        </div>
      </ConfirmDialog>
    </div>
  )
}

function ProfilesSection() {
  const profiles = useProfileStore((s) => s.profiles)
  const [showNewForm, setShowNewForm] = useState(false)
  const [newName, setNewName] = useState('')
  const [newColor, setNewColor] = useState(PROFILE_COLORS[0])
  const createProfile = useCreateProfile()

  function handleCreate() {
    if (!newName.trim()) return
    createProfile.mutate({ name: newName.trim(), color: newColor })
    setNewName('')
    setNewColor(PROFILE_COLORS[0])
    setShowNewForm(false)
  }

  return (
    <div className="rounded-lg border bg-card p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold">Profiles</h3>
        <button
          onClick={() => setShowNewForm((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-md h-8 px-3 text-xs border border-input hover:bg-accent"
        >
          <Plus className="h-3.5 w-3.5" />
          New Profile
        </button>
      </div>

      {showNewForm && (
        <div className="flex items-center gap-2 mb-4 p-3 rounded-md border bg-muted/30">
          <div className="flex gap-1.5">
            {PROFILE_COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setNewColor(c)}
                className="h-5 w-5 rounded-full transition-all"
                style={{ backgroundColor: c, outline: newColor === c ? `2px solid ${c}` : 'none', outlineOffset: 2 }}
              />
            ))}
          </div>
          <input
            autoFocus
            placeholder="Profile name"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleCreate(); if (e.key === 'Escape') setShowNewForm(false) }}
            className="flex-1 rounded border border-input bg-background px-2 py-1 text-sm"
          />
          <button
            onClick={handleCreate}
            disabled={!newName.trim()}
            className="rounded-md h-8 px-3 text-xs bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            Create
          </button>
          <button onClick={() => setShowNewForm(false)} className="p-1 rounded hover:bg-accent text-muted-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div>
        {profiles.map((profile) => (
          <ProfileRow
            key={profile.id}
            profile={profile}
            isOnly={profiles.length === 1}
            otherProfiles={profiles.filter((p) => p.id !== profile.id)}
          />
        ))}
      </div>
    </div>
  )
}

export default function SettingsPage() {
  const { theme, toggleTheme, openWalkthrough } = useUIStore()

  return (
    <PageWrapper title="Settings" description="Manage profiles, appearance, and help">
      <div className="max-w-2xl space-y-6">
        {/* Profiles */}
        <ProfilesSection />

        {/* Theme */}
        <div className="rounded-lg border bg-card p-6">
          <h3 className="font-semibold mb-4">Appearance</h3>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Theme</p>
              <p className="text-xs text-muted-foreground">Toggle between light and dark mode</p>
            </div>
            <button
              onClick={toggleTheme}
              className="inline-flex items-center gap-2 rounded-md h-9 px-4 text-sm border border-input hover:bg-accent"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            </button>
          </div>
        </div>

        <div className="rounded-lg border bg-card p-6">
          <h3 className="font-semibold mb-4">Help</h3>
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium">JobFinder walkthrough</p>
              <p className="text-xs text-muted-foreground">Review the five-step job-search route at any time.</p>
            </div>
            <button onClick={openWalkthrough} className="secondary-button">Open guide</button>
          </div>
        </div>

        {/* About */}
        <div className="rounded-lg border bg-card p-6">
          <h3 className="font-semibold mb-4">About</h3>
          <p className="text-sm text-muted-foreground">
            JobFinder is a job monitoring application that scrapes job listings,
            matches them against your resume, and provides AI-powered improvement suggestions via Groq.
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            All data stays on your machine. A free Groq API key is required for AI suggestions.
          </p>
        </div>
      </div>
    </PageWrapper>
  )
}
