import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api-client'
import { useProfileStore } from '@/stores/profile-store'
import type { OverviewStats, TrendPoint, LocationStat } from '@/types/analytics'

export function useAnalyticsOverview() {
  const activeProfileId = useProfileStore((s) => s.activeProfileId)
  return useQuery({
    queryKey: ['analytics-overview', activeProfileId],
    queryFn: () => api.get<OverviewStats>(
      activeProfileId !== null ? `/analytics/overview?profile_id=${activeProfileId}` : '/analytics/overview'
    ),
    enabled: activeProfileId !== null,
  })
}

export function useAnalyticsTrends() {
  const activeProfileId = useProfileStore((s) => s.activeProfileId)
  return useQuery({
    queryKey: ['analytics-trends', activeProfileId],
    queryFn: () => api.get<TrendPoint[]>(
      activeProfileId !== null ? `/analytics/trends?profile_id=${activeProfileId}` : '/analytics/trends'
    ),
    enabled: activeProfileId !== null,
  })
}

export function useAnalyticsLocations() {
  const activeProfileId = useProfileStore((s) => s.activeProfileId)
  return useQuery({
    queryKey: ['analytics-locations', activeProfileId],
    queryFn: () => api.get<LocationStat[]>(
      activeProfileId !== null ? `/analytics/locations?profile_id=${activeProfileId}` : '/analytics/locations'
    ),
    enabled: activeProfileId !== null,
  })
}
