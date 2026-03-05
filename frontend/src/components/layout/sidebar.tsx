import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, Briefcase, Search, FileText,
  BarChart3, Settings, PanelLeftClose, PanelLeft,
  GitBranch, Users, Target,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useUIStore } from '@/stores/ui-store'
import { ProfileSwitcher } from './profile-switcher'

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/jobs', icon: Briefcase, label: 'Jobs' },
  { to: '/search-configs', icon: Search, label: 'Search' },
  { to: '/resume', icon: FileText, label: 'Resume' },
  { to: '/pipeline', icon: GitBranch, label: 'Pipeline' },
  { to: '/contacts', icon: Users, label: 'Contacts' },
  { to: '/skills-gap', icon: Target, label: 'Skills Gap' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/settings', icon: Settings, label: 'Settings' },
]

export function Sidebar({ newJobCount }: { newJobCount?: number }) {
  const { sidebarCollapsed, toggleSidebar } = useUIStore()

  return (
    <aside
      className={cn(
        'flex flex-col border-r bg-card h-screen sticky top-0 transition-all duration-200',
        sidebarCollapsed ? 'w-16' : 'w-56',
      )}
    >
      <div className="flex items-center h-14 px-4 border-b">
        {!sidebarCollapsed && (
          <span className="font-bold text-lg tracking-tight">JobFinder</span>
        )}
        <button
          onClick={toggleSidebar}
          className={cn(
            'p-1.5 rounded-md hover:bg-accent text-muted-foreground',
            sidebarCollapsed ? 'mx-auto' : 'ml-auto',
          )}
        >
          {sidebarCollapsed ? <PanelLeft className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </button>
      </div>

      <nav className="flex-1 py-2 px-2 space-y-1">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                'hover:bg-accent hover:text-accent-foreground',
                isActive
                  ? 'bg-accent text-accent-foreground'
                  : 'text-muted-foreground',
                sidebarCollapsed && 'justify-center px-2',
              )
            }
          >
            <div className="relative">
              <Icon className="h-4 w-4 shrink-0" />
              {label === 'Jobs' && newJobCount !== undefined && newJobCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-bold text-white">
                  {newJobCount > 99 ? '99+' : newJobCount}
                </span>
              )}
            </div>
            {!sidebarCollapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="border-t px-2 py-2">
        <ProfileSwitcher />
      </div>
    </aside>
  )
}
