import { Briefcase, Eye, Send, Bookmark } from 'lucide-react'
import type { OverviewStats } from '@/types/analytics'

export function StatsCards({ stats }: { stats: OverviewStats }) {
  const cards = [
    { icon: <Briefcase className="h-5 w-5" />, label: 'Total Jobs', value: stats.total, color: 'text-blue-600 bg-blue-50 dark:bg-blue-950' },
    { icon: <Eye className="h-5 w-5" />, label: 'New', value: stats.new_count, color: 'text-green-600 bg-green-50 dark:bg-green-950' },
    { icon: <Send className="h-5 w-5" />, label: 'Applied', value: stats.by_status['applied'] || 0, color: 'text-purple-600 bg-purple-50 dark:bg-purple-950' },
    { icon: <Bookmark className="h-5 w-5" />, label: 'Saved', value: stats.by_status['saved'] || 0, color: 'text-orange-600 bg-orange-50 dark:bg-orange-950' },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div key={card.label} className="rounded-lg border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className={`rounded-lg p-2 ${card.color}`}>{card.icon}</div>
            <div>
              <p className="text-sm text-muted-foreground">{card.label}</p>
              <p className="text-2xl font-bold">{card.value}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
