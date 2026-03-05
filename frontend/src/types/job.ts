export interface Job {
  id: string
  title: string
  company: string
  company_url: string | null
  job_url: string
  location_city: string | null
  location_state: string | null
  location_country: string
  is_remote: boolean
  description: string | null
  job_type: string | null
  salary_min: number | null
  salary_max: number | null
  salary_currency: string
  date_posted: string | null
  date_scraped: string
  source: string
  status: string
  is_bookmarked: boolean
  search_config_id: number | null
  created_at: string
  match_score: number | null
  // Detail-only fields
  embedding_similarity?: number | null
  skill_overlap_score?: number | null
  keyword_score?: number | null
  match_suggestions?: string | null
  notes?: JobNote[]
  timeline?: import('./timeline').StageTransition[]
  contacts?: import('./contact').Contact[]
  contact_count?: number
}

export interface JobNote {
  id: number
  job_id: string
  content: string
  created_at: string
  updated_at: string
}

export type JobStatus = 'new' | 'seen' | 'applied' | 'saved' | 'hidden'

export interface JobFilters {
  page: number
  per_page: number
  status?: string
  state?: string
  city?: string
  source?: string
  is_remote?: boolean
  search?: string
  bookmarked?: boolean
  min_match_score?: number
  sort_by: string
  sort_order: string
  search_config_id?: number
  profile_id?: number
}
