import { cn } from '@/lib/utils'

interface EmptyStateProps {
  icon?: React.ReactNode
  title: string
  description?: string
  action?: React.ReactNode
  className?: string
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center rounded-2xl border border-dashed bg-card px-5 py-14 text-center', className)}>
      {icon && <div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary [&_svg]:h-6 [&_svg]:w-6">{icon}</div>}
      <h3 className="text-lg font-bold tracking-tight">{title}</h3>
      {description && <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
