import { cn } from '@/lib/utils'

export function SkillDemandBar({
  skill,
  percentage,
  jobCount,
  have,
}: {
  skill: string
  percentage: number
  jobCount: number
  have: boolean
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-sm w-32 truncate" title={skill}>
        {skill}
      </span>
      <div className="flex-1 h-5 rounded-full bg-muted overflow-hidden relative">
        <div
          className={cn(
            'h-full rounded-full transition-all',
            have
              ? 'bg-green-500 dark:bg-green-600'
              : 'bg-red-400 dark:bg-red-500',
          )}
          style={{ width: `${Math.min(percentage, 100)}%` }}
        />
        <span className="absolute inset-0 flex items-center justify-center text-[10px] font-medium mix-blend-difference text-white">
          {percentage}%
        </span>
      </div>
      <span className="text-xs text-muted-foreground w-16 text-right">
        {jobCount} job{jobCount !== 1 ? 's' : ''}
      </span>
    </div>
  )
}
