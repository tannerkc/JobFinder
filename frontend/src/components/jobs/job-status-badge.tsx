import { cn } from '@/lib/utils'
import { JOB_STATUS_COLORS } from '@/lib/constants'

export function JobStatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize',
        JOB_STATUS_COLORS[status] || 'bg-gray-100 text-gray-800',
      )}
    >
      {status}
    </span>
  )
}
