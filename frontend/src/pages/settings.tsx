import { Moon, Sun } from 'lucide-react'
import { PageWrapper } from '@/components/layout/page-wrapper'
import { useUIStore } from '@/stores/ui-store'

export default function SettingsPage() {
  const { theme, toggleTheme } = useUIStore()

  return (
    <PageWrapper title="Settings" description="Configure your JobFinder preferences">
      <div className="max-w-2xl space-y-6">
        {/* Theme */}
        <div className="rounded-lg border bg-card p-6">
          <h3 className="font-semibold mb-4">Appearance</h3>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Theme</p>
              <p className="text-xs text-muted-foreground">Toggle between light and dark mode</p>
            </div>
            <button
              onClick={toggleTheme}
              className="inline-flex items-center gap-2 rounded-md h-9 px-4 text-sm border border-input hover:bg-accent"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            </button>
          </div>
        </div>

        {/* About */}
        <div className="rounded-lg border bg-card p-6">
          <h3 className="font-semibold mb-4">About</h3>
          <p className="text-sm text-muted-foreground">
            JobFinder is a local-first job monitoring application that scrapes job listings,
            matches them against your resume, and provides improvement suggestions via a local LLM.
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            All data stays on your machine. No external API keys or cloud services required.
          </p>
        </div>
      </div>
    </PageWrapper>
  )
}
