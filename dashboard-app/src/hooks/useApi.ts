import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiGet, apiPatch, apiPost } from '@/api/client'
import type {
  ApiResponse,
  ApplicationDetail,
  ApplicationRow,
  ApplicationStatus,
  ATSDistributionRow,
  ATSMatch,
  Candidate,
  FollowupRow,
  FunnelStage,
  NewApplicationInput,
  Overview,
  SkillGapRow,
  SourceRow,
  TitleRow,
  WeeklyRow,
} from '@/types'

export function useOverview() {
  return useQuery({
    queryKey: ['overview'],
    queryFn: () => apiGet<ApiResponse<Overview>>('/api/overview'),
    select: (res) => res.data,
  })
}

export function useApplications() {
  return useQuery({
    queryKey: ['applications'],
    queryFn: () => apiGet<ApiResponse<ApplicationRow[]>>('/api/applications'),
    select: (res) => res.data,
  })
}

export function useApplication(id: string | undefined) {
  return useQuery({
    queryKey: ['applications', id],
    queryFn: () => apiGet<ApiResponse<ApplicationDetail>>(`/api/applications/${id}`),
    select: (res) => res.data,
    enabled: !!id,
  })
}

export function useCreateApplication() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: NewApplicationInput) =>
      apiPost<ApiResponse<ApplicationRow>>('/api/applications', input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] })
      queryClient.invalidateQueries({ queryKey: ['overview'] })
      queryClient.invalidateQueries({ queryKey: ['funnel'] })
    },
  })
}

export function useUpdateApplicationStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status, note }: { id: string; status: ApplicationStatus; note?: string }) =>
      apiPatch(`/api/applications/${id}/status`, { status, note }),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['applications'] })
      queryClient.invalidateQueries({ queryKey: ['applications', variables.id] })
      queryClient.invalidateQueries({ queryKey: ['overview'] })
      queryClient.invalidateQueries({ queryKey: ['funnel'] })
    },
  })
}

export function useFunnel() {
  return useQuery({
    queryKey: ['funnel'],
    queryFn: () => apiGet<ApiResponse<FunnelStage[]>>('/api/funnel'),
    select: (res) => res.data,
  })
}

export function useSources() {
  return useQuery({
    queryKey: ['sources'],
    queryFn: () => apiGet<ApiResponse<SourceRow[]>>('/api/sources'),
    select: (res) => res.data,
  })
}

export function useWeekly() {
  return useQuery({
    queryKey: ['weekly'],
    queryFn: () => apiGet<ApiResponse<WeeklyRow[]>>('/api/weekly'),
    select: (res) => res.data,
  })
}

export function useATSTop() {
  return useQuery({
    queryKey: ['ats', 'top'],
    queryFn: () => apiGet<ApiResponse<ATSMatch[]>>('/api/ats/top'),
    select: (res) => res.data,
  })
}

export function useATSDistribution() {
  return useQuery({
    queryKey: ['ats', 'distribution'],
    queryFn: () => apiGet<ApiResponse<ATSDistributionRow[]>>('/api/ats/distribution'),
    select: (res) => res.data,
  })
}

export function useSkillGap() {
  return useQuery({
    queryKey: ['skills', 'gap'],
    queryFn: () => apiGet<ApiResponse<SkillGapRow[]>>('/api/skills/gap'),
    select: (res) => res.data,
  })
}

export function useFollowups() {
  return useQuery({
    queryKey: ['followups'],
    queryFn: () => apiGet<ApiResponse<FollowupRow[]>>('/api/followups'),
    select: (res) => res.data,
  })
}

export function useCandidate() {
  return useQuery({
    queryKey: ['candidate'],
    queryFn: () => apiGet<ApiResponse<Candidate>>('/api/candidate'),
    select: (res) => res.data,
  })
}

export function useTitles() {
  return useQuery({
    queryKey: ['titles'],
    queryFn: () => apiGet<ApiResponse<TitleRow[]>>('/api/titles'),
    select: (res) => res.data,
  })
}
