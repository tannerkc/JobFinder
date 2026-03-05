export interface SearchConfig {
  id: number
  name: string
  search_term: string
  location: string | null
  state: string | null
  distance_miles: number
  job_type: string | null
  is_remote: boolean
  sites: string
  results_wanted: number
  hours_old: number
  is_active: boolean
  schedule_interval_hours: number
  last_scan_at: string | null
  created_at: string
  updated_at: string
  experience_level?: string | null
}

export interface SearchConfigCreate {
  name: string
  search_term: string
  location?: string
  state?: string
  distance_miles?: number
  job_type?: string
  is_remote?: boolean
  sites?: string
  results_wanted?: number
  hours_old?: number
  experience_level?: string
}

export interface ScanResult {
  scan_id: number
  jobs_found: number
  jobs_new: number
  error?: string
}

export interface ScanHistory {
  id: number
  search_config_id: number | null
  trigger_type: string
  status: string
  started_at: string
  completed_at: string | null
  jobs_found: number
  jobs_new: number
  error_message: string | null
}
