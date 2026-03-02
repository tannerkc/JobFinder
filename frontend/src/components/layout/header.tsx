import { Moon, Sun, RefreshCw } from 'lucide-react'
import { useUIStore } from '@/stores/ui-store'
import { useTriggerAllScans } from '@/hooks/use-scans'

interface HeaderProps {
  title: string
  description?: string
  actions?: React.ReactNode
}

export function Header({ title, description, actions }: HeaderProps) {
  const { theme, toggleTheme } = useUIStore()
  const triggerAll = useTriggerAllScans()

  return (
    <header className="flex items-center justify-between border-b px-6 h-14">
      <div>
        <h1 className="text-lg font-semibold">{title}</h1>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      <div className="flex items-center gap-2">
        {actions}
        <button
          onClick={() => triggerAll.mutate()}
          disabled={triggerAll.isPending}
          className="inline-flex items-center gap-2 rounded-md text-sm font-medium h-9 px-3 border border-input bg-background hover:bg-accent disabled:opacity-50"
          title="Scan all active configs"
        >
          <RefreshCw className={`h-4 w-4 ${triggerAll.isPending ? 'animate-spin' : ''}`} />
          {!triggerAll.isPending && <span className="hidden sm:inline">Scan All</span>}
        </button>
        <button
          onClick={toggleTheme}
          className="inline-flex items-center justify-center rounded-md h-9 w-9 border border-input bg-background hover:bg-accent"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </div>
    </header>
  )
}
