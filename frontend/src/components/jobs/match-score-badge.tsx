import { cn } from '@/lib/utils'
import { getMatchLabel } from '@/lib/constants'

export function MatchScoreBadge({ score }: { score: number | null | undefined }) {
  if (score == null) return null

  const { label, color } = getMatchLabel(score)
  const pct = Math.round(score * 100)

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        color,
      )}
    >
      {pct}% {label}
    </span>
  )
}
