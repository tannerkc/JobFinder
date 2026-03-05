import { Users } from 'lucide-react'

export function CompanyContactsBadge({ count }: { count: number }) {
  if (count === 0) return null

  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-300 px-1.5 py-0.5 text-[10px] font-medium">
      <Users className="h-3 w-3" />
      {count} contact{count !== 1 ? 's' : ''}
    </span>
  )
}
