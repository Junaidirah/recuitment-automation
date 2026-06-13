import { Router } from 'express'
import { getCandidateId, queryOne } from '../db.js'
import type { FunnelStage } from '../types.js'

const router = Router()

const STAGE_LABELS: Array<{ key: string; label: string }> = [
  { key: 'applications', label: 'Applied' },
  { key: 'responses', label: 'Responded' },
  { key: 'hr_screening', label: 'HR Screening' },
  { key: 'technical_test', label: 'Technical Test' },
  { key: 'technical_interview', label: 'Interview' },
  { key: 'final_interview', label: 'Final Interview' },
  { key: 'offers', label: 'Offer' },
  { key: 'accepted', label: 'Accepted' },
]

router.get('/', async (_req, res, next) => {
  try {
    const candidateId = await getCandidateId()
    const row = await queryOne<Record<string, number>>(
      `SELECT applications, responses, hr_screening, technical_test,
              technical_interview, final_interview, offers, accepted
       FROM v_interview_funnel WHERE candidate_id = $1`,
      [candidateId]
    )

    const data: FunnelStage[] = STAGE_LABELS.map(({ key, label }) => ({
      stage: label,
      count: row?.[key] ?? 0,
    }))

    res.json({ data })
  } catch (err) {
    next(err)
  }
})

export default router
