import { Router } from 'express'
import { getCandidateId, query } from '../db.js'
import type { ATSMatch } from '../types.js'

const router = Router()

router.get('/top', async (_req, res, next) => {
  try {
    const candidateId = await getCandidateId()
    const rows = await query<ATSMatch>(
      `SELECT j.title AS job_title, j.company, j.job_url,
              ams.score AS match_score, ams.grade, ams.action,
              COALESCE(ams.matched_skills, '{}') AS matched_skills,
              COALESCE(ams.missing_skills, '{}') AS missing_skills
       FROM ats_match_scores ams
       JOIN jobs j ON j.id = ams.job_id
       WHERE ams.candidate_id = $1
       ORDER BY ams.score DESC
       LIMIT 10`,
      [candidateId]
    )
    res.json({ data: rows })
  } catch (err) {
    next(err)
  }
})

router.get('/distribution', async (_req, res, next) => {
  try {
    const candidateId = await getCandidateId()
    const rows = await query<{ range: string; count: number }>(
      `SELECT range, COUNT(*)::int AS count FROM (
         SELECT CASE
           WHEN score >= 90 THEN '90-100'
           WHEN score >= 80 THEN '80-89'
           WHEN score >= 70 THEN '70-79'
           ELSE '<70'
         END AS range
         FROM ats_match_scores WHERE candidate_id = $1
       ) buckets
       GROUP BY range`,
      [candidateId]
    )

    const order = ['90-100', '80-89', '70-79', '<70']
    const map = new Map(rows.map((r) => [r.range, r.count]))
    const data = order.map((range) => ({ range, count: map.get(range) ?? 0 }))

    res.json({ data })
  } catch (err) {
    next(err)
  }
})

export default router
