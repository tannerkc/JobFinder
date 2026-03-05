export type Relationship =
  | 'recruiter'
  | 'hiring_manager'
  | 'referral'
  | 'colleague'
  | 'alumni'

export type InteractionType =
  | 'outreach_sent'
  | 'replied'
  | 'call_scheduled'
  | 'call_completed'
  | 'referral_obtained'
  | 'follow_up'
  | 'other'

export interface Contact {
  id: number
  name: string
  title: string | null
  company: string
  email: string | null
  linkedin_url: string | null
  relationship: Relationship
  notes: string | null
  created_at: string
  updated_at: string
  interaction_count: number
  last_interaction: string | null
  interactions?: Interaction[]
}

export interface ContactCreate {
  name: string
  title?: string
  company: string
  email?: string
  linkedin_url?: string
  relationship?: Relationship
  notes?: string
}

export interface Interaction {
  id: number
  contact_id: number
  interaction_type: InteractionType
  occurred_at: string
  notes: string | null
  created_at: string
}
