import { Router } from 'express'
import { getCandidateId, query } from '../db.js'

const router = Router()

router.get('/', async (_req, res, next) => {
  try {
    const candidateId = await getCandidateId()
    const rows = await query(
      `SELECT title, applications, interviews, offers, success_rate_pct
       FROM v_title_analytics
       WHERE candidate_id = $1
       ORDER BY applications DESC
       LIMIT 8`,
      [candidateId]
    )
    res.json({ data: rows })
  } catch (err) {
    next(err)
  }
})

export default router
