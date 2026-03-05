import { useState, useRef, useEffect } from 'react'
import { Check, ChevronUp, Settings } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { useUIStore } from '@/stores/ui-store'
import { useProfileStore } from '@/stores/profile-store'

export function ProfileSwitcher() {
  const { sidebarCollapsed } = useUIStore()
  const { activeProfileId, profiles, setActiveProfileId } = useProfileStore()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()

  const activeProfile = profiles.find((p) => p.id === activeProfileId) ?? profiles[0]

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  if (!activeProfile) return null

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className={cn(
          'w-full flex items-center gap-2 rounded-md px-2 py-2 text-sm',
          'hover:bg-accent transition-colors',
          sidebarCollapsed && 'justify-center',
        )}
        title={sidebarCollapsed ? activeProfile.name : undefined}
      >
        {/* Color dot */}
        <span
          className="h-3 w-3 shrink-0 rounded-full"
          style={{ backgroundColor: activeProfile.color }}
        />
        {!sidebarCollapsed && (
          <>
            <span className="flex-1 truncate text-left font-medium">{activeProfile.name}</span>
            <ChevronUp className={cn('h-3 w-3 text-muted-foreground transition-transform', !open && 'rotate-180')} />
          </>
        )}
      </button>

      {open && (
        <div className={cn(
          'absolute bottom-full mb-1 left-0 z-50 rounded-md border bg-popover shadow-md py-1',
          sidebarCollapsed ? 'w-40 left-full ml-2 bottom-0' : 'w-full',
        )}>
          {profiles.map((profile) => (
            <button
              key={profile.id}
              onClick={() => { setActiveProfileId(profile.id); setOpen(false) }}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-accent transition-colors"
            >
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: profile.color }}
              />
              <span className="flex-1 truncate text-left">{profile.name}</span>
              {profile.id === activeProfileId && (
                <Check className="h-3.5 w-3.5 text-primary shrink-0" />
              )}
            </button>
          ))}

          <div className="border-t mt-1 pt-1">
            <button
              onClick={() => { navigate('/settings'); setOpen(false) }}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:bg-accent transition-colors"
            >
              <Settings className="h-3.5 w-3.5" />
              Manage Profiles
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
