import { Lightbulb } from 'lucide-react'
import type { SkillDemand } from '@/types/skills-gap'

export function GapInsightCard({ insights }: { insights: SkillDemand[] }) {
  if (insights.length === 0) return null

  return (
    <div className="rounded-lg border bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 p-4">
      <div className="flex items-center gap-2 mb-2">
        <Lightbulb className="h-4 w-4 text-amber-600" />
        <h4 className="font-semibold text-sm text-amber-800 dark:text-amber-300">
          High-Impact Skills to Learn
        </h4>
      </div>
      <div className="space-y-1.5">
        {insights.map((skill) => (
          <p key={skill.skill} className="text-sm text-amber-700 dark:text-amber-400">
            <span className="font-medium">{skill.skill}</span>
            {' '}— requested in {skill.percentage}% of jobs ({skill.job_count} listings)
            {skill.category && (
              <span className="text-xs text-amber-600 dark:text-amber-500"> ({skill.category})</span>
            )}
          </p>
        ))}
      </div>
    </div>
  )
}
