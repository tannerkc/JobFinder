import { NavLink } from 'react-router-dom'
import {
  BarChart3,
  BriefcaseBusiness,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  FileSearch,
  FileText,
  GitBranch,
  LayoutDashboard,
  Search,
  Settings,
  Target,
  Users,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useUIStore } from '@/stores/ui-store'
import { ProfileSwitcher } from './profile-switcher'

const navGroups = [
  {
    label: 'Start here',
    items: [
      { to: '/', icon: LayoutDashboard, label: 'Overview', hint: 'Your next best action' },
    ],
  },
  {
    label: 'Find opportunities',
    items: [
      { to: '/jobs', icon: BriefcaseBusiness, label: 'Job matches', hint: 'Review jobs found for you' },
      { to: '/search-configs', icon: Search, label: 'Job searches', hint: 'Choose roles and locations' },
    ],
  },
  {
    label: 'Follow through',
    items: [
      { to: '/pipeline', icon: GitBranch, label: 'Applications', hint: 'Track interviews and offers' },
      { to: '/contacts', icon: Users, label: 'People', hint: 'Keep networking organized' },
    ],
  },
  {
    label: 'Sharpen your search',
    items: [
      { to: '/resume', icon: FileText, label: 'Your resume', hint: 'Manage the resume used to match' },
      { to: '/skills-gap', icon: Target, label: 'Skill insights', hint: 'See what employers request' },
      { to: '/analytics', icon: BarChart3, label: 'Progress', hint: 'Understand your momentum' },
    ],
  },
]

export function Sidebar({ newJobCount }: { newJobCount?: number }) {
  const {
    sidebarCollapsed,
    mobileNavOpen,
    toggleSidebar,
    closeMobileNav,
    openWalkthrough,
  } = useUIStore()

  const navigation = (
    <>
      <div className="flex h-[72px] items-center border-b px-4">
        <NavLink to="/" onClick={closeMobileNav} className="flex min-w-0 items-center gap-3">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <FileSearch className="h-5 w-5" />
          </div>
          {!sidebarCollapsed && (
            <div className="min-w-0">
              <span className="block text-base font-extrabold tracking-tight">JobFinder</span>
              <span className="block truncate text-[11px] text-muted-foreground">A clearer path to your next role</span>
            </div>
          )}
        </NavLink>
        <button onClick={closeMobileNav} className="icon-button ml-auto md:hidden" aria-label="Close navigation">
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-2 py-4" aria-label="Main navigation">
        {navGroups.map((group, groupIndex) => (
          <div key={group.label} className={cn(groupIndex > 0 && 'mt-5')}>
            {!sidebarCollapsed && (
              <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground/80">
                {group.label}
              </p>
            )}
            <div className="space-y-1">
              {group.items.map(({ to, icon: Icon, label, hint }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/'}
                  onClick={closeMobileNav}
                  title={sidebarCollapsed ? `${label} — ${hint}` : undefined}
                  className={({ isActive }) =>
                    cn(
                      'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors',
                      isActive
                        ? 'bg-primary/10 text-primary'
                        : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                      sidebarCollapsed && 'justify-center px-2',
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && <span className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-primary" />}
                      <div className="relative shrink-0">
                        <Icon className="h-[18px] w-[18px]" />
                        {to === '/jobs' && newJobCount !== undefined && newJobCount > 0 && (
                          <span className="absolute -right-2 -top-2 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-coral px-1 text-[9px] font-extrabold text-white ring-2 ring-card">
                            {newJobCount > 99 ? '99+' : newJobCount}
                          </span>
                        )}
                      </div>
                      {!sidebarCollapsed && (
                        <div className="min-w-0">
                          <span className="block text-sm font-semibold leading-4">{label}</span>
                          <span className="mt-0.5 block truncate text-[11px] leading-4 text-muted-foreground">{hint}</span>
                        </div>
                      )}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t p-2">
        <button
          onClick={() => { openWalkthrough(); closeMobileNav() }}
          className={cn(
            'mb-1 flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold text-muted-foreground hover:bg-accent hover:text-foreground',
            sidebarCollapsed && 'justify-center px-2',
          )}
          title={sidebarCollapsed ? 'How JobFinder works' : undefined}
        >
          <CircleHelp className="h-[18px] w-[18px]" />
          {!sidebarCollapsed && <span>How this works</span>}
        </button>
        <NavLink
          to="/settings"
          onClick={closeMobileNav}
          className={({ isActive }) => cn(
            'mb-2 flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold text-muted-foreground hover:bg-accent hover:text-foreground',
            isActive && 'bg-primary/10 text-primary',
            sidebarCollapsed && 'justify-center px-2',
          )}
          title={sidebarCollapsed ? 'Settings' : undefined}
        >
          <Settings className="h-[18px] w-[18px]" />
          {!sidebarCollapsed && <span>Settings</span>}
        </NavLink>
        <ProfileSwitcher />
        <button
          onClick={toggleSidebar}
          className="mt-2 hidden w-full items-center justify-center gap-2 rounded-lg py-1.5 text-[11px] font-medium text-muted-foreground hover:bg-accent md:flex"
          aria-label={sidebarCollapsed ? 'Expand navigation' : 'Collapse navigation'}
        >
          {sidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <><ChevronLeft className="h-4 w-4" /><span>Collapse</span></>}
        </button>
      </div>
    </>
  )

  return (
    <>
      <aside
        className={cn(
          'sticky top-0 z-40 hidden h-screen shrink-0 flex-col border-r bg-card transition-[width] duration-200 md:flex',
          sidebarCollapsed ? 'w-[72px]' : 'w-[260px]',
        )}
      >
        {navigation}
      </aside>

      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button className="absolute inset-0 bg-slate-950/45 backdrop-blur-[2px]" onClick={closeMobileNav} aria-label="Close navigation" />
          <aside className="relative flex h-full w-[min(88vw,320px)] flex-col bg-card shadow-2xl">
            {navigation}
          </aside>
        </div>
      )}
    </>
  )
}
