export type ApplicationStatus =
  | 'Wishlist' | 'Preparing CV' | 'Applied'
  | 'HR Screening' | 'Technical Test' | 'Interview'
  | 'Final Interview' | 'Offer' | 'Accepted'
  | 'Rejected' | 'Ghosted' | 'Withdrawn'

export type ApplicationMethod =
  | 'Easy Apply' | 'Company Website' | 'Email'
  | 'Referral' | 'Recruiter Outreach'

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
