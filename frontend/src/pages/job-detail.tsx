import { useParams, Link } from 'react-router-dom'
import { useState } from 'react'
import {
  ArrowLeft, ExternalLink, MapPin, Building2, Calendar,
  Bookmark, Clock, Send, Trash2, Users,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatDate, formatSalary } from '@/lib/utils'
import { PageWrapper } from '@/components/layout/page-wrapper'
import { JobStatusBadge } from '@/components/jobs/job-status-badge'
import { MatchScoreBadge } from '@/components/jobs/match-score-badge'
import { SuggestionPanel } from '@/components/matches/suggestion-panel'
import { Skeleton } from '@/components/shared/loading-skeleton'
import { useJob, useUpdateJobStatus, useToggleBookmark, useAddNote, useDeleteNote } from '@/hooks/use-jobs'
import { StageTimeline } from '@/components/timeline/stage-timeline'
import { AddStageForm } from '@/components/timeline/add-stage-form'
import { CompanyContactsBadge } from '@/components/contacts/company-contacts-badge'
import { JOB_STATUSES } from '@/lib/constants'

export default function JobDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { data, isLoading } = useJob(id)
  const updateStatus = useUpdateJobStatus()
  const toggleBookmark = useToggleBookmark()
  const addNote = useAddNote()
  const deleteNote = useDeleteNote()
  const [noteText, setNoteText] = useState('')

  const job = data?.data

  if (isLoading) {
    return (
      <PageWrapper title="Loading...">
        <div className="space-y-4">
          <Skeleton className="h-8 w-1/2" />
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-64 w-full" />
        </div>
      </PageWrapper>
    )
  }

  if (!job) {
    return (
      <PageWrapper title="Job Not Found">
        <p className="text-muted-foreground">This job listing could not be found.</p>
        <Link to="/jobs" className="text-primary hover:underline mt-2 inline-block">Back to Jobs</Link>
      </PageWrapper>
    )
  }

  const location = [job.location_city, job.location_state].filter(Boolean).join(', ')
  const salary = formatSalary(job.salary_min ?? undefined, job.salary_max ?? undefined)

  const handleAddNote = () => {
    if (!noteText.trim() || !id) return
    addNote.mutate({ jobId: id, content: noteText.trim() })
    setNoteText('')
  }

  return (
    <PageWrapper
      title={job.title}
      actions={
        <Link
          to="/jobs"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          aria-label="Back to job matches"
        >
          <ArrowLeft className="h-4 w-4" /> <span className="hidden sm:inline">Back to matches</span>
        </Link>
      }
    >
      <div className="max-w-4xl space-y-6">
        {/* Header info */}
        <div className="rounded-lg border bg-card p-6">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-2xl font-bold">{job.title}</h2>
              <div className="mt-2 flex items-center gap-4 text-muted-foreground flex-wrap">
                <span className="inline-flex items-center gap-1">
                  <Building2 className="h-4 w-4" /> {job.company}
                </span>
                {location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-4 w-4" /> {location}
                  </span>
                )}
                {Boolean(job.is_remote) && (
                  <span className="inline-flex items-center gap-1 text-blue-600">
                    <MapPin className="h-4 w-4" /> Remote
                  </span>
                )}
                {job.date_posted && (
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-4 w-4" /> Posted {formatDate(job.date_posted)}
                  </span>
                )}
              </div>
              <div className="mt-3 flex items-center gap-3 flex-wrap">
                <JobStatusBadge status={job.status} />
                <MatchScoreBadge score={job.match_score} />
                {salary && <span className="text-sm font-medium text-green-700 dark:text-green-400">{salary}</span>}
                <span className="text-xs text-muted-foreground capitalize">{job.source} &middot; {job.job_type || 'Full-time'}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => toggleBookmark.mutate({ id: job.id, is_bookmarked: !job.is_bookmarked })}
                className="p-2 rounded-md hover:bg-accent"
              >
                <Bookmark className={cn('h-5 w-5', job.is_bookmarked ? 'fill-current text-yellow-500' : 'text-muted-foreground')} />
              </button>
              <a
                href={job.job_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md text-sm font-medium h-9 px-4 bg-primary text-primary-foreground hover:bg-primary/90"
              >
                Apply <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Status actions */}
          <div className="mt-4 flex items-center gap-2 border-t pt-4">
            <span className="text-sm text-muted-foreground mr-2">Status:</span>
            {JOB_STATUSES.map((s) => (
              <button
                key={s}
                onClick={() => updateStatus.mutate({ id: job.id, status: s })}
                className={cn(
                  'rounded-md px-3 py-1 text-xs font-medium capitalize border',
                  job.status === s
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-background hover:bg-accent border-input',
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Match score breakdown */}
        {job.match_score != null && (
          <div className="rounded-lg border bg-card p-6">
            <h3 className="font-semibold mb-3">Match Score Breakdown</h3>
            <div className="grid grid-cols-3 gap-4">
              <ScoreBar label="Embedding Similarity" score={job.embedding_similarity} weight={50} />
              <ScoreBar label="Skill Overlap" score={job.skill_overlap_score} weight={30} />
              <ScoreBar label="Keyword Match" score={job.keyword_score} weight={20} />
            </div>
          </div>
        )}

        {/* Application Timeline */}
        <div className="rounded-lg border bg-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Application Timeline</h3>
            {id && <AddStageForm jobId={id} />}
          </div>
          <StageTimeline stages={job.timeline || []} jobId={job.id} />
        </div>

        {/* Contacts */}
        {job.contacts && job.contacts.length > 0 && (
          <div className="rounded-lg border bg-card p-6">
            <h3 className="font-semibold mb-3 inline-flex items-center gap-2">
              <Users className="h-4 w-4" />
              Contacts at {job.company}
            </h3>
            <div className="space-y-2">
              {job.contacts.map((c) => (
                <div key={c.id} className="flex items-center gap-3 rounded-md bg-muted p-2.5 text-sm">
                  <span className="font-medium">{c.name}</span>
                  {c.title && <span className="text-muted-foreground">{c.title}</span>}
                  {c.email && (
                    <a href={`mailto:${c.email}`} className="text-primary hover:underline ml-auto text-xs">
                      {c.email}
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* AI Suggestions */}
        {id && <SuggestionPanel jobId={id} />}

        {/* Description */}
        <div className="rounded-lg border bg-card p-6">
          <h3 className="font-semibold mb-3">Job Description</h3>
          <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap">
            {job.description || 'No description available.'}
          </div>
        </div>

        {/* Notes */}
        <div className="rounded-lg border bg-card p-6">
          <h3 className="font-semibold mb-3">Notes</h3>
          <div className="flex gap-2 mb-4">
            <input
              type="text"
              placeholder="Add a note..."
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddNote()}
              className="flex-1 h-9 rounded-md border border-input bg-background px-3 text-sm"
            />
            <button
              onClick={handleAddNote}
              disabled={!noteText.trim() || addNote.isPending}
              className="inline-flex items-center gap-1 rounded-md h-9 px-3 text-sm bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </div>
          {job.notes && job.notes.length > 0 ? (
            <div className="space-y-2">
              {job.notes.map((note) => (
                <div key={note.id} className="flex items-start justify-between rounded-md bg-muted p-3 text-sm">
                  <div>
                    <p>{note.content}</p>
                    <p className="text-xs text-muted-foreground mt-1">{formatDate(note.created_at)}</p>
                  </div>
                  <button
                    onClick={() => deleteNote.mutate({ jobId: job.id, noteId: note.id })}
                    className="p-1 rounded hover:bg-background text-muted-foreground"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No notes yet.</p>
          )}
        </div>
      </div>
    </PageWrapper>
  )
}

function ScoreBar({ label, score, weight }: { label: string; score?: number | null; weight: number }) {
  const pct = score != null ? Math.round(score * 100) : 0
  return (
    <div>
      <div className="flex items-center justify-between text-sm mb-1">
        <span>{label}</span>
        <span className="text-muted-foreground">{pct}%</span>
      </div>
      <div className="h-2 rounded-full bg-muted overflow-hidden">
        <div
          className="h-full rounded-full bg-primary transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="text-xs text-muted-foreground mt-1">Weight: {weight}%</p>
    </div>
  )
}
