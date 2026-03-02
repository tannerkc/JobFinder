import { getMatchLabel } from '@/lib/constants'
import { cn } from '@/lib/utils'

interface MatchDetailPanelProps {
  overall: number
  embedding: number
  skillOverlap: number
  keyword: number
}

export function MatchDetailPanel({ overall, embedding, skillOverlap, keyword }: MatchDetailPanelProps) {
  const { label, color } = getMatchLabel(overall)
  const pct = Math.round(overall * 100)

  return (
    <div className="rounded-lg border bg-card p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="font-semibold">Match Score</h4>
        <span className={cn('rounded-full px-3 py-1 text-sm font-medium', color)}>
          {pct}% - {label}
        </span>
      </div>

      <div className="space-y-3">
        <ScoreRow label="Semantic Similarity" value={embedding} weight={50} />
        <ScoreRow label="Skill Overlap" value={skillOverlap} weight={30} />
        <ScoreRow label="Keyword Match" value={keyword} weight={20} />
      </div>
    </div>
  )
}

function ScoreRow({ label, value, weight }: { label: string; value: number; weight: number }) {
  const pct = Math.round(value * 100)
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="text-muted-foreground">{label} ({weight}%)</span>
        <span className="font-medium">{pct}%</span>
      </div>
      <div className="h-2 rounded-full bg-muted overflow-hidden">
        <div
          className="h-full rounded-full bg-primary transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}
