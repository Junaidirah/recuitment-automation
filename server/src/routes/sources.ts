import { Router } from 'express'
import { getCandidateId, query } from '../db.js'
import type { SourceRow } from '../types.js'

const router = Router()

router.get('/', async (_req, res, next) => {
  try {
    const candidateId = await getCandidateId()
    const rows = await query<SourceRow>(
      `SELECT source_platform AS platform, applications, responses, interviews, offers
       FROM v_source_effectiveness
       WHERE candidate_id = $1
       ORDER BY applications DESC`,
      [candidateId]
    )
    res.json({ data: rows })
  } catch (err) {
    next(err)
  }
})

export default router
