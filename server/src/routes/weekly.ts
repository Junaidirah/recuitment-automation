import { Router } from 'express'
import { getCandidateId, query } from '../db.js'
import type { WeeklyRow } from '../types.js'

const router = Router()

router.get('/', async (_req, res, next) => {
  try {
    const candidateId = await getCandidateId()
    const rows = await query<WeeklyRow>(
      `SELECT
         to_char(date_trunc('week', application_date), 'Mon') || ' W' ||
           to_char(date_trunc('week', application_date), 'W') AS week,
         COUNT(*)::int AS applied,
         COUNT(*) FILTER (WHERE status != 'Applied')::int AS responses
       FROM applications
       WHERE candidate_id = $1
       GROUP BY date_trunc('week', application_date)
       ORDER BY date_trunc('week', application_date) DESC
       LIMIT 6`,
      [candidateId]
    )
    res.json({ data: rows.reverse() })
  } catch (err) {
    next(err)
  }
})

export default router
