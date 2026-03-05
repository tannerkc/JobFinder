export const ROUTES = {
  DASHBOARD: '/',
  JOBS: '/jobs',
  JOB_DETAIL: '/jobs/:id',
  SEARCH_CONFIGS: '/search-configs',
  RESUME: '/resume',
  ANALYTICS: '/analytics',
  SETTINGS: '/settings',
  PIPELINE: '/pipeline',
  CONTACTS: '/contacts',
  SKILLS_GAP: '/skills-gap',
} as const

export const JOB_STATUSES = ['new', 'seen', 'applied', 'saved', 'hidden'] as const

export const JOB_STATUS_COLORS: Record<string, string> = {
  new: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
  seen: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300',
  applied: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
  saved: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
  hidden: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
}

export const MATCH_SCORE_COLORS: Record<string, string> = {
  excellent: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
  good: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-300',
  fair: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
  weak: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300',
  poor: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
}

export function getMatchLabel(score: number): { label: string; color: string } {
  if (score >= 0.8) return { label: 'Excellent', color: MATCH_SCORE_COLORS.excellent }
  if (score >= 0.6) return { label: 'Good', color: MATCH_SCORE_COLORS.good }
  if (score >= 0.4) return { label: 'Fair', color: MATCH_SCORE_COLORS.fair }
  if (score >= 0.2) return { label: 'Weak', color: MATCH_SCORE_COLORS.weak }
  return { label: 'Poor', color: MATCH_SCORE_COLORS.poor }
}

export const US_STATES = [
  { code: 'AL', name: 'Alabama' }, { code: 'AK', name: 'Alaska' },
  { code: 'AZ', name: 'Arizona' }, { code: 'AR', name: 'Arkansas' },
  { code: 'CA', name: 'California' }, { code: 'CO', name: 'Colorado' },
  { code: 'CT', name: 'Connecticut' }, { code: 'DE', name: 'Delaware' },
  { code: 'FL', name: 'Florida' }, { code: 'GA', name: 'Georgia' },
  { code: 'HI', name: 'Hawaii' }, { code: 'ID', name: 'Idaho' },
  { code: 'IL', name: 'Illinois' }, { code: 'IN', name: 'Indiana' },
  { code: 'IA', name: 'Iowa' }, { code: 'KS', name: 'Kansas' },
  { code: 'KY', name: 'Kentucky' }, { code: 'LA', name: 'Louisiana' },
  { code: 'ME', name: 'Maine' }, { code: 'MD', name: 'Maryland' },
  { code: 'MA', name: 'Massachusetts' }, { code: 'MI', name: 'Michigan' },
  { code: 'MN', name: 'Minnesota' }, { code: 'MS', name: 'Mississippi' },
  { code: 'MO', name: 'Missouri' }, { code: 'MT', name: 'Montana' },
  { code: 'NE', name: 'Nebraska' }, { code: 'NV', name: 'Nevada' },
  { code: 'NH', name: 'New Hampshire' }, { code: 'NJ', name: 'New Jersey' },
  { code: 'NM', name: 'New Mexico' }, { code: 'NY', name: 'New York' },
  { code: 'NC', name: 'North Carolina' }, { code: 'ND', name: 'North Dakota' },
  { code: 'OH', name: 'Ohio' }, { code: 'OK', name: 'Oklahoma' },
  { code: 'OR', name: 'Oregon' }, { code: 'PA', name: 'Pennsylvania' },
  { code: 'RI', name: 'Rhode Island' }, { code: 'SC', name: 'South Carolina' },
  { code: 'SD', name: 'South Dakota' }, { code: 'TN', name: 'Tennessee' },
  { code: 'TX', name: 'Texas' }, { code: 'UT', name: 'Utah' },
  { code: 'VT', name: 'Vermont' }, { code: 'VA', name: 'Virginia' },
  { code: 'WA', name: 'Washington' }, { code: 'WV', name: 'West Virginia' },
  { code: 'WI', name: 'Wisconsin' }, { code: 'WY', name: 'Wyoming' },
  { code: 'DC', name: 'Washington DC' },
] as const

export const JOB_SOURCES = ['indeed', 'linkedin', 'glassdoor', 'zip_recruiter'] as const

export const PIPELINE_STAGES = [
  'applied', 'phone_screen', 'technical_interview',
  'onsite', 'offer', 'rejected', 'accepted', 'withdrawn',
] as const

export const PIPELINE_STAGE_LABELS: Record<string, string> = {
  applied: 'Applied',
  phone_screen: 'Phone Screen',
  technical_interview: 'Technical Interview',
  onsite: 'Onsite',
  offer: 'Offer',
  rejected: 'Rejected',
  accepted: 'Accepted',
  withdrawn: 'Withdrawn',
}

export const PIPELINE_STAGE_COLORS: Record<string, string> = {
  applied: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
  phone_screen: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-300',
  technical_interview: 'bg-violet-100 text-violet-800 dark:bg-violet-900 dark:text-violet-300',
  onsite: 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300',
  offer: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-300',
  rejected: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
  accepted: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
  withdrawn: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300',
}

export const RELATIONSHIP_TYPES = [
  { value: 'recruiter', label: 'Recruiter' },
  { value: 'hiring_manager', label: 'Hiring Manager' },
  { value: 'referral', label: 'Referral' },
  { value: 'colleague', label: 'Colleague' },
  { value: 'alumni', label: 'Alumni' },
] as const

export const INTERACTION_TYPES = [
  { value: 'outreach_sent', label: 'Outreach Sent' },
  { value: 'replied', label: 'Replied' },
  { value: 'call_scheduled', label: 'Call Scheduled' },
  { value: 'call_completed', label: 'Call Completed' },
  { value: 'referral_obtained', label: 'Referral Obtained' },
  { value: 'follow_up', label: 'Follow Up' },
  { value: 'other', label: 'Other' },
] as const
