import { Router } from 'express'
import { getCandidateId, query } from '../db.js'
import type { FollowupRow } from '../types.js'

const router = Router()

router.get('/', async (_req, res, next) => {
  try {
    const candidateId = await getCandidateId()
    const rows = await query<FollowupRow>(
      `SELECT job_title AS title, company, application_date::text,
              waiting_days AS days_waiting, source_platform AS platform
       FROM v_followup_needed
       WHERE candidate_id = $1
       ORDER BY waiting_days DESC`,
      [candidateId]
    )
    res.json({ data: rows })
  } catch (err) {
    next(err)
  }
})

export default router
