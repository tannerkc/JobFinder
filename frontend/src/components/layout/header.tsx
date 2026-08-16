import { HelpCircle, Menu, Moon, Radar, Sun } from 'lucide-react'
import { useUIStore } from '@/stores/ui-store'
import { useTriggerAllScans } from '@/hooks/use-scans'

interface HeaderProps {
  title: string
  description?: string
  actions?: React.ReactNode
}

export function Header({ title, description, actions }: HeaderProps) {
  const { theme, toggleTheme, openMobileNav, openWalkthrough } = useUIStore()
  const triggerAll = useTriggerAllScans()

  return (
    <header className="sticky top-0 z-30 flex min-h-[72px] items-center justify-between border-b bg-background/95 px-4 backdrop-blur sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          onClick={openMobileNav}
          className="icon-button md:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="min-w-0 py-3">
          <p className="mb-0.5 text-[10px] font-bold uppercase tracking-[0.18em] text-primary">Job search workspace</p>
          <h1 className="truncate text-lg font-bold tracking-tight sm:text-xl">{title}</h1>
          {description && <p className="hidden truncate text-sm text-muted-foreground sm:block">{description}</p>}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {actions}
        <button
          onClick={() => triggerAll.mutate()}
          disabled={triggerAll.isPending}
          className="secondary-button hidden sm:inline-flex"
          title="Run all active job searches"
        >
          <Radar className={`h-4 w-4 ${triggerAll.isPending ? 'animate-spin' : ''}`} />
          <span>{triggerAll.isPending ? 'Finding…' : 'Find new jobs'}</span>
        </button>
        <button
          onClick={openWalkthrough}
          className="icon-button hidden sm:inline-flex"
          aria-label="Open walkthrough"
          title="How JobFinder works"
        >
          <HelpCircle className="h-4 w-4" />
        </button>
        <button
          onClick={toggleTheme}
          className="icon-button hidden sm:inline-flex"
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </div>
    </header>
  )
}
