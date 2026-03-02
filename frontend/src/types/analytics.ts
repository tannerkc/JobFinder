export interface OverviewStats {
  total: number
  new_count: number
  by_status: Record<string, number>
  by_source: Record<string, number>
}

export interface TrendPoint {
  date: string
  count: number
}

export interface LocationStat {
  state: string
  city: string | null
  count: number
}
