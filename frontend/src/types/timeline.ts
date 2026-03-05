export type PipelineStage =
  | 'applied'
  | 'phone_screen'
  | 'technical_interview'
  | 'onsite'
  | 'offer'
  | 'rejected'
  | 'accepted'
  | 'withdrawn'

export interface StageTransition {
  id: number
  job_id: string
  stage: PipelineStage
  entered_at: string
  exited_at: string | null
  contact_name: string | null
  contact_email: string | null
  contact_title: string | null
  notes: string | null
  created_at: string
}

export interface PipelineStageSummary {
  stage: PipelineStage
  count: number
  job_ids: string[]
}
