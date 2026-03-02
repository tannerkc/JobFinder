import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api-client'
import type { OverviewStats, TrendPoint, LocationStat } from '@/types/analytics'

export function useAnalyticsOverview() {
  return useQuery({
    queryKey: ['analytics-overview'],
    queryFn: () => api.get<OverviewStats>('/analytics/overview'),
  })
}

export function useAnalyticsTrends() {
  return useQuery({
    queryKey: ['analytics-trends'],
    queryFn: () => api.get<TrendPoint[]>('/analytics/trends'),
  })
}

export function useAnalyticsLocations() {
  return useQuery({
    queryKey: ['analytics-locations'],
    queryFn: () => api.get<LocationStat[]>('/analytics/locations'),
  })
}
