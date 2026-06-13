import { Router } from 'express'
import { getCandidateId, queryOne } from '../db.js'
import type { Candidate } from '../types.js'

const router = Router()

interface CandidateRow {
  name: string
  current_role: string
  location: string
  ats_score: number
  ats_grade: string
  years_exp: number
  profile_json: any
}

router.get('/', async (_req, res, next) => {
  try {
    const candidateId = await getCandidateId()
    const row = await queryOne<CandidateRow>(
      `SELECT name, current_position AS current_role, location,
              ats_score, ats_grade, years_exp, profile_json
       FROM candidates WHERE id = $1`,
      [candidateId]
    )
    if (!row) return res.status(404).json({ error: 'Candidate not found' })

    const analysis = row.profile_json?.analysis ?? {}
    const skills = row.profile_json?.skills?.technical ?? []

    const data: Candidate = {
      name: row.name,
      current_role: row.current_role,
      location: row.location,
      ats_score: row.ats_score,
      ats_grade: row.ats_grade,
      years_exp: row.years_exp,
      skills,
      strengths: analysis.strengths ?? [],
      improvements: analysis.improvements ?? [],
      recommended_titles: analysis.recommended_titles ?? [],
      career_advice: analysis.career_advice ?? '',
    }

    res.json({ data })
  } catch (err) {
    next(err)
  }
})

export default router
