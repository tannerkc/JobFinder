import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

interface PaginationProps {
  page: number
  totalPages: number
  onPageChange: (page: number) => void
}

export function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null

  return (
    <div className="flex items-center justify-center gap-2 mt-4">
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        className={cn(
          'inline-flex items-center justify-center rounded-md text-sm font-medium h-9 px-3',
          'border border-input bg-background hover:bg-accent hover:text-accent-foreground',
          'disabled:opacity-50 disabled:pointer-events-none',
        )}
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      <span className="text-sm text-muted-foreground">
        Page {page} of {totalPages}
      </span>
      <button
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
        className={cn(
          'inline-flex items-center justify-center rounded-md text-sm font-medium h-9 px-3',
          'border border-input bg-background hover:bg-accent hover:text-accent-foreground',
          'disabled:opacity-50 disabled:pointer-events-none',
        )}
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  )
}
