export interface MatchResult {
  id: number
  resume_id: number
  job_id: string
  overall_score: number
  embedding_similarity: number
  skill_overlap_score: number
  keyword_score: number
  suggestions: string | null
  computed_at: string
}

export interface Suggestion {
  category: string
  suggestion: string
  priority: 'high' | 'medium' | 'low'
}
