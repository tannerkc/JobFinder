import { User, Mail, Linkedin, MessageSquare } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatDate } from '@/lib/utils'
import type { Contact } from '@/types/contact'

const RELATIONSHIP_COLORS: Record<string, string> = {
  recruiter: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
  hiring_manager: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
  referral: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
  colleague: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300',
  alumni: 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300',
}

const RELATIONSHIP_LABELS: Record<string, string> = {
  recruiter: 'Recruiter',
  hiring_manager: 'Hiring Manager',
  referral: 'Referral',
  colleague: 'Colleague',
  alumni: 'Alumni',
}

export function ContactCard({
  contact,
  onClick,
}: {
  contact: Contact
  onClick?: () => void
}) {
  return (
    <div
      className={cn(
        'rounded-lg border bg-card p-4 hover:shadow-md transition-shadow',
        onClick && 'cursor-pointer',
      )}
      onClick={onClick}
    >
      <div className="flex items-start gap-3">
        <div className="rounded-full bg-muted p-2">
          <User className="h-4 w-4 text-muted-foreground" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-medium text-sm">{contact.name}</span>
            <span
              className={cn(
                'rounded-md px-1.5 py-0.5 text-[10px] font-medium',
                RELATIONSHIP_COLORS[contact.relationship] || RELATIONSHIP_COLORS.colleague,
              )}
            >
              {RELATIONSHIP_LABELS[contact.relationship] || contact.relationship}
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            {contact.title ? `${contact.title} at ` : ''}{contact.company}
          </p>

          <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
            {contact.email && (
              <a
                href={`mailto:${contact.email}`}
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1 hover:text-foreground"
              >
                <Mail className="h-3 w-3" /> {contact.email}
              </a>
            )}
            {contact.linkedin_url && (
              <a
                href={contact.linkedin_url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1 hover:text-foreground"
              >
                <Linkedin className="h-3 w-3" /> LinkedIn
              </a>
            )}
          </div>

          <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <MessageSquare className="h-3 w-3" />
              {contact.interaction_count} interaction{contact.interaction_count !== 1 ? 's' : ''}
            </span>
            {contact.last_interaction && (
              <span>Last: {formatDate(contact.last_interaction)}</span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
