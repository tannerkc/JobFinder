export interface Resume {
  id: number
  filename: string
  file_type: string
  raw_text: string
  parsed_skills: string | null
  parsed_name: string | null
  parsed_email: string | null
  parsed_phone: string | null
  is_active: boolean
  uploaded_at: string
  profile_id: number | null
}
