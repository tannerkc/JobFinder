export interface Profile {
  id: number
  name: string
  color: string
  created_at: string
  updated_at: string
}

export interface ProfileCreate {
  name: string
  color?: string
}

export interface ProfileUpdate {
  name?: string
  color?: string
}
