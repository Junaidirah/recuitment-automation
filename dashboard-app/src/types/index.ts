export type ApplicationStatus =
  | 'Wishlist'
  | 'Preparing CV'
  | 'Applied'
  | 'HR Screening'
  | 'Technical Test'
  | 'Interview'
  | 'Final Interview'
  | 'Offer'
  | 'Accepted'
  | 'Rejected'
  | 'Ghosted'
  | 'Withdrawn'

export type ApplicationMethod =
  | 'Easy Apply'
  | 'Company Website'
  | 'Email'
  | 'Referral'
  | 'Recruiter Outreach'

export interface Overview {
  total_applications: number
  this_week: number
  this_month: number
  active: number
  rejected: number
  ghosted: number
  interviews: number
  offers: number
  accepted: number
  response_rate_pct: number
  ghost_rate_pct: number
  offer_rate_pct: number
}

export interface ApplicationRow {
  id: string
  company: string
  title: string
  status: ApplicationStatus
  application_date: string
  platform: string
  ats_score: number
  days_since_update: number
  is_ghosted: boolean
  needs_followup: boolean
  job_url: string | null
  notes: string | null
}

export interface NewApplicationInput {
  company: string
  title: string
  platform: string
  job_url?: string
  location?: string
  application_date?: string
  status?: ApplicationStatus
  application_method?: ApplicationMethod
  notes?: string
}

export interface StatusHistoryEntry {
  from_status: ApplicationStatus | null
  to_status: ApplicationStatus
  changed_at: string
  note: string | null
}

export interface ApplicationDetail extends ApplicationRow {
  status_history: StatusHistoryEntry[]
}

export interface FunnelStage {
  stage: string
  count: number
}

export interface SourceRow {
  platform: string
  applications: number
  responses: number
  interviews: number
  offers: number
}

export interface WeeklyRow {
  week: string
  applied: number
  responses: number
}

export interface ATSMatch {
  job_title: string
  company: string
  match_score: number
  grade: string
  action: 'APPLY NOW' | 'REVIEW' | 'SKIP'
  matched_skills: string[]
  missing_skills: string[]
  job_url?: string | null
}

export interface ATSDistributionRow {
  range: '90-100' | '80-89' | '70-79' | '<70'
  count: number
}

export interface SkillGapRow {
  skill: string
  have: number
  market: number
}

export interface FollowupRow {
  company: string
  title: string
  application_date: string
  days_waiting: number
  platform: string
}

export interface TitleRow {
  title: string
  applications: number
  interviews: number
  offers: number
  success_rate_pct: number
}

export interface Candidate {
  name: string
  current_role: string
  location: string
  ats_score: number
  ats_grade: string
  years_exp: number
  skills: string[]
  strengths: string[]
  improvements: string[]
  recommended_titles: string[]
  career_advice: string
}

export interface ApiResponse<T> {
  data: T
  meta?: { total: number; page: number }
}

/** Mapping ke shadcn Badge variant + warna semantik (token theme, bukan hex). */
export const STATUS_VARIANT: Record<
  ApplicationStatus,
  { variant: 'default' | 'secondary' | 'outline' | 'destructive'; className?: string }
> = {
  Wishlist: { variant: 'outline' },
  'Preparing CV': { variant: 'secondary' },
  Applied: { variant: 'secondary', className: 'bg-sky-500/10 text-sky-600 dark:text-sky-400' },
  'HR Screening': {
    variant: 'secondary',
    className: 'bg-violet-500/10 text-violet-600 dark:text-violet-400',
  },
  'Technical Test': {
    variant: 'secondary',
    className: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  },
  Interview: {
    variant: 'secondary',
    className: 'bg-orange-500/10 text-orange-600 dark:text-orange-400',
  },
  'Final Interview': {
    variant: 'secondary',
    className: 'bg-pink-500/10 text-pink-600 dark:text-pink-400',
  },
  Offer: {
    variant: 'secondary',
    className: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  },
  Accepted: { variant: 'default', className: 'bg-emerald-600 text-white hover:bg-emerald-600' },
  Rejected: { variant: 'destructive' },
  Ghosted: { variant: 'outline', className: 'text-muted-foreground' },
  Withdrawn: { variant: 'outline' },
}

export const ALL_STATUSES: ApplicationStatus[] = [
  'Wishlist',
  'Preparing CV',
  'Applied',
  'HR Screening',
  'Technical Test',
  'Interview',
  'Final Interview',
  'Offer',
  'Accepted',
  'Rejected',
  'Ghosted',
  'Withdrawn',
]

export const ALL_APPLICATION_METHODS: ApplicationMethod[] = [
  'Easy Apply',
  'Company Website',
  'Email',
  'Referral',
  'Recruiter Outreach',
]
