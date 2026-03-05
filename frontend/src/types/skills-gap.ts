export interface SkillDemand {
  skill: string
  category: string | null
  job_count: number
  percentage: number
  have: boolean
}

export interface SkillsGapReport {
  total_jobs: number
  skills_you_have: SkillDemand[]
  skills_you_lack: SkillDemand[]
  coverage_percentage: number
}

export interface SkillTrend {
  skill: string
  job_count: number
  percentage: number
}

export interface SkillDemandResponse {
  skills: SkillDemand[]
  total_jobs: number
}
