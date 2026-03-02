export interface ApiResponse<T> {
  success: boolean
  data: T | null
  error: string | null
  meta: PaginationMeta | null
}

export interface PaginationMeta {
  page: number
  per_page: number
  total: number
  total_pages: number
}
