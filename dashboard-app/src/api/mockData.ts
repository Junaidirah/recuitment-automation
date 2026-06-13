/**
 * Static snapshot of `npm run seed` output — used only when VITE_USE_MOCK=true,
 * for offline dev without a Postgres connection. Mirrors real /api/* shapes.
 */
import type {
  ApplicationDetail,
  ApplicationRow,
  ATSDistributionRow,
  ATSMatch,
  Candidate,
  FollowupRow,
  FunnelStage,
  Overview,
  SkillGapRow,
  SourceRow,
  TitleRow,
  WeeklyRow,
} from '@/types'

const overview: Overview = {
  total_applications: 20,
  this_week: 20,
  this_month: 20,
  active: 20,
  rejected: 0,
  ghosted: 0,
  interviews: 0,
  offers: 0,
  accepted: 0,
  response_rate_pct: 0,
  ghost_rate_pct: 0,
  offer_rate_pct: 0,
}

const applications: ApplicationRow[] = [
  { id: '3b0ef277-9275-4ff4-baa4-e7969bea1847', company: 'Grab', title: 'Identity Management Engineer', status: 'Applied', application_date: '2026-06-11', platform: 'LinkedIn', ats_score: 90, days_since_update: 1, is_ghosted: false, needs_followup: false, job_url: 'https://id.linkedin.com/jobs/view/identity-management-engineer-at-grab-4416194625', notes: null },
  { id: '1158008a-4574-4c5f-b806-748720eb5d2c', company: 'Diksha Technologies', title: 'QA Engineer', status: 'Applied', application_date: '2026-06-11', platform: 'LinkedIn', ats_score: 87, days_since_update: 1, is_ghosted: false, needs_followup: false, job_url: 'https://id.linkedin.com/jobs/view/qa-engineer-at-diksha-technologies-4426193560', notes: null },
  { id: '5a271a3a-c15d-41c9-a77d-73e74df458b8', company: 'StraitsX', title: 'Site Reliability Engineer', status: 'Applied', application_date: '2026-06-11', platform: 'LinkedIn', ats_score: 90, days_since_update: 1, is_ghosted: false, needs_followup: false, job_url: 'https://id.linkedin.com/jobs/view/site-reliability-engineer-at-straitsx-4426034627', notes: null },
  { id: '2aeabc87-d826-4c95-be50-24f271309a39', company: 'JAC Recruitment', title: 'QA Engineer', status: 'Applied', application_date: '2026-06-11', platform: 'LinkedIn', ats_score: 87, days_since_update: 1, is_ghosted: false, needs_followup: false, job_url: 'https://id.linkedin.com/jobs/view/qa-engineer-at-jac-recruitment-4410284965', notes: null },
  { id: 'd45782af-3eec-4ba5-b477-3fb59955cb73', company: 'Glints', title: 'Cyber Security Engineer', status: 'Applied', application_date: '2026-06-11', platform: 'LinkedIn', ats_score: 90, days_since_update: 1, is_ghosted: false, needs_followup: false, job_url: 'https://id.linkedin.com/jobs/view/cyber-security-engineer-at-glints-4426183697', notes: null },
  { id: '20bef3f3-3e3d-4cb8-9106-c88ad9a1b84c', company: 'Mekari', title: 'Product Security Engineer', status: 'Applied', application_date: '2026-06-11', platform: 'LinkedIn', ats_score: 90, days_since_update: 1, is_ghosted: false, needs_followup: false, job_url: 'https://id.linkedin.com/jobs/view/product-security-engineer-at-mekari-4426103727', notes: null },
  { id: 'd98712c0-a542-4349-827b-c3fcf099176f', company: 'Knowtex', title: 'Software Engineer (Applications Engineering)', status: 'Applied', application_date: '2026-06-11', platform: 'LinkedIn', ats_score: 85, days_since_update: 1, is_ghosted: false, needs_followup: false, job_url: 'https://www.linkedin.com/jobs/view/software-engineer-applications-engineering-at-knowtex-4426188202', notes: null },
  { id: 'd3ce0586-1449-4d32-9e0b-bd48f064de22', company: 'Polymarket', title: 'Software Engineer - Markets', status: 'Applied', application_date: '2026-06-11', platform: 'LinkedIn', ats_score: 85, days_since_update: 1, is_ghosted: false, needs_followup: false, job_url: 'https://www.linkedin.com/jobs/view/software-engineer-markets-at-polymarket-4423161575', notes: null },
  { id: 'a61ef280-aa67-43aa-a3a3-84dd58e5eceb', company: 'Ruby Labs', title: 'MCP Engineer / AI Backend Engineer', status: 'Applied', application_date: '2026-06-11', platform: 'Indeed', ats_score: 95, days_since_update: 1, is_ghosted: false, needs_followup: false, job_url: 'https://id.indeed.com/viewjob?jk=13f58f9c263d7e95', notes: null },
  { id: '9949232d-d7ca-45ff-b1b3-56b4b6e82fb6', company: 'Deloitte', title: 'T&T Consultant - Innovation Cloud Development Center - Java Developer (Backend Engineer) - ID', status: 'Applied', application_date: '2026-06-11', platform: 'Indeed', ats_score: 95, days_since_update: 1, is_ghosted: false, needs_followup: false, job_url: 'https://id.indeed.com/viewjob?jk=81c1e27caf710bf4', notes: null },
  { id: 'adf521d4-ce71-42e6-8713-92017f1dc042', company: 'Astro Technologies Indonesia', title: 'Data Engineer', status: 'Applied', application_date: '2026-06-11', platform: 'Indeed', ats_score: 90, days_since_update: 1, is_ghosted: false, needs_followup: false, job_url: 'https://id.indeed.com/viewjob?jk=08d38e68e1e56673', notes: null },
  { id: '6b43bd6b-ae87-47ec-b89b-f02851276c4f', company: 'PT Asuransi Digital Bersama', title: 'Backend Engineer', status: 'Applied', application_date: '2026-06-11', platform: 'Indeed', ats_score: 95, days_since_update: 1, is_ghosted: false, needs_followup: false, job_url: 'https://id.indeed.com/viewjob?jk=8d0f2fcc6f5d8c0d', notes: null },
  { id: 'f565a1f9-1d31-4b69-95f3-e2d3664ef548', company: 'Grab', title: 'Software Engineer in Test - Insurance', status: 'Applied', application_date: '2026-06-11', platform: 'Indeed', ats_score: 100, days_since_update: 1, is_ghosted: false, needs_followup: false, job_url: 'https://id.indeed.com/viewjob?jk=893ddf063ba3d598', notes: null },
  { id: '25734580-42e2-4755-8906-7b93e5366d99', company: 'NTT DATA', title: 'Associate Quality Assurance', status: 'Applied', application_date: '2026-06-11', platform: 'Indeed', ats_score: 87, days_since_update: 1, is_ghosted: false, needs_followup: false, job_url: 'https://id.indeed.com/viewjob?jk=ba4091c10eedbf2f', notes: null },
  { id: 'cb1ded07-03e0-4d31-80fa-5430ce9a40da', company: 'Global Tiket Network', title: 'Software Engineer Intern', status: 'Applied', application_date: '2026-06-11', platform: 'Indeed', ats_score: 90, days_since_update: 1, is_ghosted: false, needs_followup: false, job_url: 'https://id.indeed.com/viewjob?jk=668792c7e2221953', notes: null },
  { id: '4072d82f-70c4-4150-856a-35731906ca73', company: 'MEKARI (PT. Mid Solusi Nusantara)', title: 'Product Security Engineer', status: 'Applied', application_date: '2026-06-11', platform: 'Indeed', ats_score: 90, days_since_update: 1, is_ghosted: false, needs_followup: false, job_url: 'https://id.indeed.com/viewjob?jk=fb5f0fdf1e8f2bb0', notes: null },
  { id: 'a0665d1c-a93d-4f3c-9d9c-deded9106807', company: 'Kawan Lama Group', title: 'Devops/ Platform/ Automation & Regression Engineer', status: 'Applied', application_date: '2026-06-11', platform: 'Indeed', ats_score: 90, days_since_update: 1, is_ghosted: false, needs_followup: false, job_url: 'https://id.indeed.com/viewjob?jk=db3f030abe2025d7', notes: null },
  { id: 'a63aafa8-9bcd-4bdf-a9a7-a87f6d96877a', company: 'NinjaOne', title: 'Software Engineer [Ruby] - Bandung Indonesia', status: 'Applied', application_date: '2026-06-11', platform: 'Indeed', ats_score: 100, days_since_update: 1, is_ghosted: false, needs_followup: false, job_url: 'https://id.indeed.com/viewjob?jk=8ff81d0cb483ed81', notes: null },
  { id: '932fd8a2-3765-4fc6-b126-12eeb640d9f9', company: 'Remofirst', title: 'AI Engineer', status: 'Applied', application_date: '2026-06-11', platform: 'Indeed', ats_score: 90, days_since_update: 1, is_ghosted: false, needs_followup: false, job_url: 'https://id.indeed.com/viewjob?jk=a5c8c0c72bd4693b', notes: null },
  { id: '918a281e-7d38-4997-93ce-6b404bc1983f', company: 'Welsend Malaysia', title: 'Data Analyst', status: 'Applied', application_date: '2026-06-11', platform: 'Indeed', ats_score: 90, days_since_update: 1, is_ghosted: false, needs_followup: false, job_url: 'https://id.indeed.com/viewjob?jk=dc2c5a8c47621b03', notes: null },
]

const funnel: FunnelStage[] = [
  { stage: 'Applied', count: 20 },
  { stage: 'Responded', count: 0 },
  { stage: 'HR Screening', count: 0 },
  { stage: 'Technical Test', count: 0 },
  { stage: 'Interview', count: 0 },
  { stage: 'Final Interview', count: 0 },
  { stage: 'Offer', count: 0 },
  { stage: 'Accepted', count: 0 },
]

const sources: SourceRow[] = [
  { platform: 'Indeed', applications: 12, responses: 0, interviews: 0, offers: 0 },
  { platform: 'LinkedIn', applications: 8, responses: 0, interviews: 0, offers: 0 },
]

const weekly: WeeklyRow[] = [{ week: 'Jun W2', applied: 20, responses: 0 }]

const atsTop: ATSMatch[] = [
  { job_title: 'Software Engineer in Test - Insurance', company: 'Grab', job_url: 'https://id.indeed.com/viewjob?jk=893ddf063ba3d598', match_score: 100, grade: 'Excellent', action: 'APPLY NOW', matched_skills: ['REST APIs', 'Git', 'PostgreSQL', 'Docker', 'Node.js'], missing_skills: [] },
  { job_title: 'Software Engineer [Ruby] - Bandung Indonesia', company: 'NinjaOne', job_url: 'https://id.indeed.com/viewjob?jk=8ff81d0cb483ed81', match_score: 100, grade: 'Excellent', action: 'APPLY NOW', matched_skills: ['REST APIs', 'Git', 'PostgreSQL', 'Docker', 'Node.js'], missing_skills: [] },
  { job_title: 'MCP Engineer / AI Backend Engineer', company: 'Ruby Labs', job_url: 'https://id.indeed.com/viewjob?jk=13f58f9c263d7e95', match_score: 95, grade: 'Excellent', action: 'APPLY NOW', matched_skills: ['Python', 'REST APIs', 'Docker', 'Git', 'Node.js'], missing_skills: [] },
  { job_title: 'T&T Consultant - Innovation Cloud Development Center - Java Developer (Backend Engineer) - ID', company: 'Deloitte', job_url: 'https://id.indeed.com/viewjob?jk=81c1e27caf710bf4', match_score: 95, grade: 'Excellent', action: 'APPLY NOW', matched_skills: ['REST APIs', 'PostgreSQL', 'Docker', 'Git', 'Node.js'], missing_skills: [] },
  { job_title: 'Backend Engineer', company: 'PT Asuransi Digital Bersama', job_url: 'https://id.indeed.com/viewjob?jk=8d0f2fcc6f5d8c0d', match_score: 95, grade: 'Excellent', action: 'APPLY NOW', matched_skills: ['REST APIs', 'PostgreSQL', 'Docker', 'Git', 'Node.js'], missing_skills: [] },
  { job_title: 'Data Engineer', company: 'Astro Technologies Indonesia', job_url: 'https://id.indeed.com/viewjob?jk=08d38e68e1e56673', match_score: 90, grade: 'Excellent', action: 'APPLY NOW', matched_skills: ['Python', 'SQL', 'PostgreSQL', 'Docker', 'Git'], missing_skills: [] },
  { job_title: 'Site Reliability Engineer', company: 'StraitsX', job_url: 'https://id.linkedin.com/jobs/view/site-reliability-engineer-at-straitsx-4426034627', match_score: 90, grade: 'Excellent', action: 'APPLY NOW', matched_skills: ['Docker', 'Nginx', 'Git', 'Python', 'REST APIs'], missing_skills: [] },
  { job_title: 'Cyber Security Engineer', company: 'Glints', job_url: 'https://id.linkedin.com/jobs/view/cyber-security-engineer-at-glints-4426183697', match_score: 90, grade: 'Excellent', action: 'APPLY NOW', matched_skills: ['Python', 'Git', 'REST APIs', 'Docker', 'PostgreSQL'], missing_skills: [] },
  { job_title: 'Identity Management Engineer', company: 'Grab', job_url: 'https://id.linkedin.com/jobs/view/identity-management-engineer-at-grab-4416194625', match_score: 90, grade: 'Excellent', action: 'APPLY NOW', matched_skills: ['Python', 'Git', 'REST APIs', 'Docker', 'PostgreSQL'], missing_skills: [] },
  { job_title: 'Product Security Engineer', company: 'Mekari', job_url: 'https://id.linkedin.com/jobs/view/product-security-engineer-at-mekari-4426103727', match_score: 90, grade: 'Excellent', action: 'APPLY NOW', matched_skills: ['Python', 'Git', 'REST APIs', 'Docker', 'PostgreSQL'], missing_skills: [] },
]

const atsDistribution: ATSDistributionRow[] = [
  { range: '90-100', count: 15 },
  { range: '80-89', count: 12 },
  { range: '70-79', count: 6 },
  { range: '<70', count: 2 },
]

const skillGap: SkillGapRow[] = [
  { skill: 'TypeScript', have: 90, market: 85 },
  { skill: 'Docker', have: 85, market: 85 },
  { skill: 'AWS/GCP', have: 40, market: 80 },
  { skill: 'Kubernetes', have: 15, market: 75 },
  { skill: 'Go', have: 90, market: 70 },
  { skill: 'GraphQL', have: 15, market: 60 },
  { skill: 'NestJS', have: 85, market: 60 },
  { skill: 'Kafka', have: 15, market: 55 },
]

const followups: FollowupRow[] = []

const candidate: Candidate = {
  name: 'Junaidi Rahmat',
  current_role: 'Software Engineer (Part-Time)',
  location: 'Bandung, West Java, Indonesia',
  ats_score: 94,
  ats_grade: 'Excellent',
  years_exp: 2,
  skills: ['Go', 'TypeScript', 'JavaScript', 'Python', 'PHP', 'C/C++', 'Node.js', 'Express.js', 'React.js', 'NestJS', 'Prisma ORM', 'PostgreSQL', 'MySQL', 'Redis', 'Docker', 'Nginx', 'Traefik', 'REST APIs', 'Git', 'Claude Code', 'Jupyter Notebook'],
  strengths: [
    'Consistently quantified achievements across all roles (7 enterprise platforms delivered, 40+ bugs resolved, 30% stability gain, 15% API speed improvement) — makes CV stand out in ATS keyword scoring',
    "High-demand tech stack: Go + TypeScript + NestJS + PostgreSQL + Redis + Docker aligns precisely with Indonesia's backend engineering job market (Grab, Gojek, Tokopedia, StraitsX)",
    'Multi-industry experience (fintech, psychology platform, enterprise software, energy) demonstrates adaptability and breadth at an early career stage',
  ],
  improvements: [
    'PDF word-merging artifacts (words running together in professional summary) — regenerate CV PDF with proper text export settings to ensure ATS parsers read correctly',
    "Missing spoken languages section — add 'Indonesian (Native), English (Professional)' to improve international ATS compatibility score",
    'Portfolio/GitHub URL not fully qualified — include complete URL (e.g., github.com/junaidi-rahmat) as ATS systems parse hyperlinks better when fully specified',
  ],
  recommended_titles: ['Backend Engineer', 'Software Engineer (Go)', 'Full Stack Engineer', 'Platform Engineer', 'Fullstack AI Engineer'],
  career_advice:
    "Junaidi's Go + TypeScript stack and strong quantified impact make him competitive for mid-level backend roles at Indonesian product companies and regional tech firms. The two highest-ROI skills to add now are: (1) Kubernetes — even basic k8s knowledge unlocks 'Senior' job descriptions, and (2) one cloud platform (AWS or GCP) — most Indonesian startups deploy on one of these. Targeting remote-friendly companies like Second Talent and Practical DevSecOps allows strong career growth without relocating from Bandung. At current trajectory, a Senior Backend Engineer title is realistic within 12–18 months.",
}

const titles: TitleRow[] = [
  { title: 'Product Security Engineer', applications: 2, interviews: 0, offers: 0, success_rate_pct: 0 },
  { title: 'QA Engineer', applications: 2, interviews: 0, offers: 0, success_rate_pct: 0 },
  { title: 'Backend Engineer', applications: 1, interviews: 0, offers: 0, success_rate_pct: 0 },
  { title: 'Data Analyst', applications: 1, interviews: 0, offers: 0, success_rate_pct: 0 },
  { title: 'Data Engineer', applications: 1, interviews: 0, offers: 0, success_rate_pct: 0 },
  { title: 'Devops/ Platform/ Automation & Regression Engineer', applications: 1, interviews: 0, offers: 0, success_rate_pct: 0 },
  { title: 'Identity Management Engineer', applications: 1, interviews: 0, offers: 0, success_rate_pct: 0 },
  { title: 'Cyber Security Engineer', applications: 1, interviews: 0, offers: 0, success_rate_pct: 0 },
]

export function getMockData(endpoint: string): unknown {
  // GET /api/applications/:id
  const detailMatch = endpoint.match(/^\/api\/applications\/([^/]+)$/)
  if (detailMatch) {
    const app = applications.find((a) => a.id === detailMatch[1]) ?? applications[0]
    const detail: ApplicationDetail = { ...app, status_history: [] }
    return { data: detail }
  }

  switch (endpoint) {
    case '/api/overview':
      return { data: overview }
    case '/api/applications':
      return { data: applications, meta: { total: applications.length, page: 1 } }
    case '/api/funnel':
      return { data: funnel }
    case '/api/sources':
      return { data: sources }
    case '/api/weekly':
      return { data: weekly }
    case '/api/ats/top':
      return { data: atsTop }
    case '/api/ats/distribution':
      return { data: atsDistribution }
    case '/api/skills/gap':
      return { data: skillGap }
    case '/api/followups':
      return { data: followups }
    case '/api/candidate':
      return { data: candidate }
    case '/api/titles':
      return { data: titles }
    default:
      return { data: null }
  }
}
