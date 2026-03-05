import { Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatDate } from '@/lib/utils'
import { PIPELINE_STAGE_LABELS, PIPELINE_STAGE_COLORS } from '@/lib/constants'
import { useDeleteStage } from '@/hooks/use-timeline'
import type { StageTransition } from '@/types/timeline'

function computeDuration(enteredAt: string, exitedAt: string | null): string {
  const start = new Date(enteredAt).getTime()
  const end = exitedAt ? new Date(exitedAt).getTime() : Date.now()
  const diffMs = end - start
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
  if (diffHours < 24) return diffHours <= 1 ? '< 1 hour' : `${diffHours} hours`
  const diffDays = Math.floor(diffHours / 24)
  return diffDays === 1 ? '1 day' : `${diffDays} days`
}

export function StageTimeline({ stages, jobId }: { stages: StageTransition[]; jobId: string }) {
  const deleteStage = useDeleteStage()

  if (stages.length === 0) {
    return <p className="text-sm text-muted-foreground">No pipeline stages recorded yet.</p>
  }

  return (
    <div className="relative">
      {/* Vertical line */}
      <div className="absolute left-3 top-2 bottom-2 w-0.5 bg-border" />

      <div className="space-y-4">
        {stages.map((stage, i) => {
          const isActive = !stage.exited_at
          const isLast = i === stages.length - 1
          const colorClass = PIPELINE_STAGE_COLORS[stage.stage] || PIPELINE_STAGE_COLORS.applied

          return (
            <div key={stage.id} className="relative flex gap-3 pl-1">
              {/* Dot */}
              <div
                className={cn(
                  'relative z-10 mt-1.5 h-5 w-5 rounded-full border-2 shrink-0',
                  isActive
                    ? 'border-primary bg-primary'
                    : 'border-muted-foreground/40 bg-card',
                )}
              >
                {isActive && (
                  <span className="absolute inset-0 animate-ping rounded-full bg-primary/30" />
                )}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={cn('rounded-md px-2 py-0.5 text-xs font-medium', colorClass)}>
                    {PIPELINE_STAGE_LABELS[stage.stage] || stage.stage}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {formatDate(stage.entered_at)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    ({computeDuration(stage.entered_at, stage.exited_at)}{isActive ? ' - active' : ''})
                  </span>
                  <button
                    onClick={() => deleteStage.mutate({ jobId, stageId: stage.id })}
                    className="p-0.5 rounded hover:bg-accent text-muted-foreground ml-auto"
                    title="Remove stage"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>

                {(stage.contact_name || stage.notes) && (
                  <div className="mt-1 text-xs text-muted-foreground space-y-0.5">
                    {stage.contact_name && (
                      <p>
                        Contact: {stage.contact_name}
                        {stage.contact_email && ` (${stage.contact_email})`}
                      </p>
                    )}
                    {stage.notes && <p>{stage.notes}</p>}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
