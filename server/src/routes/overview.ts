import { Router } from 'express'
import { getCandidateId, queryOne } from '../db.js'
import type { Overview } from '../types.js'

const router = Router()

const EMPTY_OVERVIEW: Overview = {
  total_applications: 0,
  this_week: 0,
  this_month: 0,
  active: 0,
  rejected: 0,
  ghosted: 0,
  interviews: 0,
  offers: 0,
  accepted: 0,
  response_rate_pct: 0,
  ghost_rate_pct: 0,
  offer_rate_pct: 0,
}

router.get('/', async (_req, res, next) => {
  try {
    const candidateId = await getCandidateId()
    const row = await queryOne<Overview>(
      `SELECT total_applications, this_week, this_month, active, rejected, ghosted,
              interviews, offers, accepted, response_rate_pct, ghost_rate_pct, offer_rate_pct
       FROM v_application_overview WHERE candidate_id = $1`,
      [candidateId]
    )
    res.json({ data: row ?? EMPTY_OVERVIEW })
  } catch (err) {
    next(err)
  }
})

export default router
