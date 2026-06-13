import { Router } from 'express'
import { z } from 'zod'
import { getCandidateId, query, queryOne } from '../db.js'
import type { ApplicationMethod, ApplicationRow, ApplicationStatus } from '../types.js'

const router = Router()

const STATUSES: ApplicationStatus[] = [
  'Wishlist', 'Preparing CV', 'Applied',
  'HR Screening', 'Technical Test', 'Interview',
  'Final Interview', 'Offer', 'Accepted',
  'Rejected', 'Ghosted', 'Withdrawn',
]

const METHODS: ApplicationMethod[] = [
  'Easy Apply', 'Company Website', 'Email', 'Referral', 'Recruiter Outreach',
]

const LIST_SQL = `
  SELECT
    a.id, j.company, j.title, a.status, a.application_date::text,
    a.source_platform AS platform,
    COALESCE(ams.score, 0) AS ats_score,
    (CURRENT_DATE - COALESCE(a.last_status_update, a.application_date)) AS days_since_update,
    (a.status = 'Ghosted') AS is_ghosted,
    (a.status = 'Applied' AND (CURRENT_DATE - a.application_date) > 7) AS needs_followup,
    j.job_url, a.notes
  FROM applications a
  JOIN jobs j ON j.id = a.job_id
  LEFT JOIN ats_match_scores ams ON ams.job_id = a.job_id AND ams.candidate_id = a.candidate_id
  WHERE a.candidate_id = $1
`

router.get('/', async (_req, res, next) => {
  try {
    const candidateId = await getCandidateId()
    const rows = await query<ApplicationRow>(
      `${LIST_SQL} ORDER BY a.application_date DESC`,
      [candidateId]
    )
    res.json({ data: rows, meta: { total: rows.length, page: 1 } })
  } catch (err) {
    next(err)
  }
})

router.get('/:id', async (req, res, next) => {
  try {
    const candidateId = await getCandidateId()
    const row = await queryOne<ApplicationRow>(
      `${LIST_SQL} AND a.id = $2`,
      [candidateId, req.params.id]
    )
    if (!row) return res.status(404).json({ error: 'Application not found' })

    const history = await query(
      `SELECT from_status, to_status, changed_at, note
       FROM application_status_history
       WHERE application_id = $1
       ORDER BY changed_at`,
      [req.params.id]
    )

    res.json({ data: { ...row, status_history: history } })
  } catch (err) {
    next(err)
  }
})

const createApplicationSchema = z.object({
  company: z.string().min(1),
  title: z.string().min(1),
  platform: z.string().min(1),
  job_url: z.string().optional(),
  location: z.string().optional(),
  application_date: z.string().optional(),
  status: z.enum(STATUSES as [ApplicationStatus, ...ApplicationStatus[]]).optional(),
  application_method: z.enum(METHODS as [ApplicationMethod, ...ApplicationMethod[]]).optional(),
  notes: z.string().optional(),
})

router.post('/', async (req, res, next) => {
  try {
    const body = createApplicationSchema.parse(req.body)
    const candidateId = await getCandidateId()

    let job = await queryOne<{ id: string }>(
      `SELECT id FROM jobs WHERE lower(company) = lower($1) AND lower(title) = lower($2) LIMIT 1`,
      [body.company, body.title]
    )

    if (!job) {
      job = await queryOne<{ id: string }>(
        `INSERT INTO jobs (title, company, location, job_url, source_platform, collected_date)
         VALUES ($1, $2, $3, $4, $5, CURRENT_DATE)
         RETURNING id`,
        [body.title, body.company, body.location || null, body.job_url || null, body.platform]
      )
    }

    const application = await queryOne<{ id: string }>(
      `INSERT INTO applications (job_id, candidate_id, status, application_date, application_method, source_platform, notes)
       VALUES ($1, $2, $3, COALESCE($4, CURRENT_DATE), $5, $6, $7)
       RETURNING id`,
      [
        job!.id,
        candidateId,
        body.status || 'Applied',
        body.application_date || null,
        body.application_method || null,
        body.platform,
        body.notes || null,
      ]
    )

    const row = await queryOne<ApplicationRow>(`${LIST_SQL} AND a.id = $2`, [
      candidateId,
      application!.id,
    ])

    res.status(201).json({ data: row })
  } catch (err) {
    next(err)
  }
})

const statusUpdateSchema = z.object({
  status: z.enum(STATUSES as [ApplicationStatus, ...ApplicationStatus[]]),
  note: z.string().optional(),
})

router.patch('/:id/status', async (req, res, next) => {
  try {
    const body = statusUpdateSchema.parse(req.body)
    const updated = await queryOne(
      `UPDATE applications SET status = $1 WHERE id = $2 RETURNING id, status`,
      [body.status, req.params.id]
    )
    if (!updated) return res.status(404).json({ error: 'Application not found' })

    if (body.note) {
      await query(
        `UPDATE application_status_history
         SET note = $1
         WHERE application_id = $2 AND id = (
           SELECT id FROM application_status_history
           WHERE application_id = $2 ORDER BY changed_at DESC LIMIT 1
         )`,
        [body.note, req.params.id]
      )
    }

    res.json({ data: updated })
  } catch (err) {
    next(err)
  }
})

export default router
