import { Router } from 'express'
import { getCandidateId, query } from '../db.js'
import type { SkillGapRow } from '../types.js'

const router = Router()

router.get('/gap', async (_req, res, next) => {
  try {
    const candidateId = await getCandidateId()
    const rows = await query<SkillGapRow>(
      `SELECT skill, have_pct AS have, market_pct AS market
       FROM skill_gap_benchmark
       WHERE candidate_id = $1
       ORDER BY market_pct DESC`,
      [candidateId]
    )
    res.json({ data: rows })
  } catch (err) {
    next(err)
  }
})

export default router
