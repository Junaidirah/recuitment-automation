/**
 * seed.ts — Backfill the job_tracker database from existing pipeline output.
 *
 * Sources (all within Recruitment-Agent/):
 *  - Candidates/Profiles/junaidi_rahmat_analysis_2026-06-12.json  → candidates, candidate_skills, skill_gap_benchmark
 *  - Output/Applications/*\/match_summary.json                    → jobs, applications, ats_match_scores
 *  - analysis.job_matches[]                                       → jobs, ats_match_scores (not-yet-applied matches)
 *
 * Idempotent: safe to re-run (uses ON CONFLICT / existence checks).
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { pool, query, queryOne } from '../db.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '../../../') // Recruitment-Agent/

function readJSON(relPath: string) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, relPath), 'utf-8'))
}

function platformFromUrl(url?: string | null): string {
  if (!url) return 'Other'
  try {
    const host = new URL(url).hostname.toLowerCase().replace(/^www\./, '')
    if (host.includes('linkedin')) return 'LinkedIn'
    if (host.includes('indeed')) return 'Indeed'
    if (host.includes('jobstreet')) return 'Jobstreet'
    if (host.includes('glints')) return 'Glints'
    const label = host.split('.')[0]
    return label.charAt(0).toUpperCase() + label.slice(1)
  } catch {
    return 'Other'
  }
}

function gradeFromScore(score: number): string {
  if (score >= 90) return 'Excellent'
  if (score >= 80) return 'Strong'
  if (score >= 70) return 'Good'
  return 'Fair'
}

function actionFromScore(score: number): 'APPLY NOW' | 'REVIEW' | 'SKIP' {
  if (score >= 80) return 'APPLY NOW'
  if (score >= 65) return 'REVIEW'
  return 'SKIP'
}

async function upsertSkill(name: string): Promise<string> {
  const row = await queryOne<{ id: string }>(
    `INSERT INTO skills (name) VALUES ($1)
     ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name
     RETURNING id`,
    [name]
  )
  return row!.id
}

/** Find an existing job by company+title (exact, then fuzzy), else insert a new one. */
async function findOrCreateJob(opts: { title: string; company: string; job_url?: string | null }): Promise<string> {
  const exact = await queryOne<{ id: string }>(
    `SELECT id FROM jobs WHERE company ILIKE $1 AND title ILIKE $2 LIMIT 1`,
    [opts.company, opts.title]
  )
  if (exact) return exact.id

  // Fuzzy match requires BOTH company and title to be reasonably similar —
  // a loose threshold here causes unrelated postings (e.g. two different
  // "Software Engineer" roles at the same company) to collide.
  const fuzzy = await queryOne<{ id: string }>(
    `SELECT id FROM jobs
     WHERE similarity(company, $1) >= 0.6 AND similarity(title, $2) >= 0.6
     ORDER BY similarity(company, $1) + similarity(title, $2) DESC
     LIMIT 1`,
    [opts.company, opts.title]
  )
  if (fuzzy) return fuzzy.id

  const platform = platformFromUrl(opts.job_url)
  const inserted = await queryOne<{ id: string }>(
    `INSERT INTO jobs (title, company, job_url, source_platform, posted_date, collected_date, is_active)
     VALUES ($1, $2, $3, $4, CURRENT_DATE, CURRENT_DATE, true)
     RETURNING id`,
    [opts.title, opts.company, opts.job_url ?? null, platform]
  )
  return inserted!.id
}

async function main() {
  console.log('Seeding job_tracker database...\n')

  // ── 1. Candidate ────────────────────────────────────────────────────────
  const analysis = readJSON('Candidates/Profiles/junaidi_rahmat_analysis_2026-06-12.json')
  const candidate = analysis.candidate

  const candidateRow = await queryOne<{ id: string }>(
    `INSERT INTO candidates (name, email, phone, location, current_position, years_exp, ats_score, ats_grade, profile_json)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
     ON CONFLICT (email) DO UPDATE SET
       name = EXCLUDED.name, phone = EXCLUDED.phone, location = EXCLUDED.location,
       current_position = EXCLUDED.current_position, years_exp = EXCLUDED.years_exp,
       ats_score = EXCLUDED.ats_score, ats_grade = EXCLUDED.ats_grade, profile_json = EXCLUDED.profile_json
     RETURNING id`,
    [
      candidate.name, candidate.email, candidate.phone, candidate.location,
      candidate.current_role, candidate.years_exp,
      analysis.analysis.ats_score, analysis.analysis.ats_grade,
      JSON.stringify(analysis),
    ]
  )
  const candidateId = candidateRow!.id
  console.log(`Candidate: ${candidate.name} (${candidateId})`)

  // ── 2. Candidate skills ─────────────────────────────────────────────────
  for (const name of analysis.skills.technical as string[]) {
    const skillId = await upsertSkill(name)
    await query(
      `INSERT INTO candidate_skills (candidate_id, skill_id, skill_type) VALUES ($1,$2,'technical')
       ON CONFLICT DO NOTHING`,
      [candidateId, skillId]
    )
  }
  for (const name of analysis.skills.soft as string[]) {
    const skillId = await upsertSkill(name)
    await query(
      `INSERT INTO candidate_skills (candidate_id, skill_id, skill_type) VALUES ($1,$2,'soft')
       ON CONFLICT DO NOTHING`,
      [candidateId, skillId]
    )
  }
  console.log(`Skills: ${analysis.skills.technical.length} technical, ${analysis.skills.soft.length} soft`)

  // ── 3. Applications from match_summary.json ────────────────────────────
  const appsDir = path.join(ROOT, 'Output/Applications')
  const folders = fs.readdirSync(appsDir).filter((f) =>
    fs.existsSync(path.join(appsDir, f, 'match_summary.json'))
  )

  let appCount = 0
  for (const folder of folders) {
    const summary = readJSON(`Output/Applications/${folder}/match_summary.json`)
    const jobId = await findOrCreateJob({
      title: summary.job_title,
      company: summary.company_name,
      job_url: summary.apply_link,
    })

    const platform = platformFromUrl(summary.apply_link)
    const method = platform === 'LinkedIn' || platform === 'Indeed' ? 'Easy Apply' : 'Company Website'

    const existingApp = await queryOne<{ id: string }>(
      `SELECT id FROM applications WHERE job_id = $1 AND candidate_id = $2`,
      [jobId, candidateId]
    )
    if (!existingApp) {
      await query(
        `INSERT INTO applications (job_id, candidate_id, status, application_date, application_method, source_platform)
         VALUES ($1,$2,'Applied',$3,$4,$5)`,
        [jobId, candidateId, summary.generated_date, method, platform]
      )
      appCount++
    }

    const score = summary.match_score as number
    const breakdown = summary.score_breakdown ?? {}
    await query(
      `INSERT INTO ats_match_scores
         (job_id, candidate_id, score, grade, action, title_pts, skills_pts, exp_pts, location_pts, recency_pts, matched_skills, missing_skills)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
       ON CONFLICT (job_id, candidate_id) DO UPDATE SET
         score = EXCLUDED.score, grade = EXCLUDED.grade, action = EXCLUDED.action,
         title_pts = EXCLUDED.title_pts, skills_pts = EXCLUDED.skills_pts, exp_pts = EXCLUDED.exp_pts,
         location_pts = EXCLUDED.location_pts, recency_pts = EXCLUDED.recency_pts,
         matched_skills = EXCLUDED.matched_skills, missing_skills = EXCLUDED.missing_skills,
         scored_at = NOW()`,
      [
        jobId, candidateId, score, gradeFromScore(score), actionFromScore(score),
        breakdown.title_relevance ?? null, breakdown.skills_overlap ?? null,
        breakdown.experience_level ?? null, breakdown.location_match ?? null,
        breakdown.source_recency ?? null,
        summary.matched_skills ?? [], summary.missing_skills ?? [],
      ]
    )
  }
  console.log(`Applications: ${appCount} new (of ${folders.length} match summaries)`)

  // ── 4. Top job matches not yet applied (analysis.job_matches) ──────────
  let matchCount = 0
  for (const jm of analysis.analysis.job_matches as any[]) {
    const jobId = await findOrCreateJob({
      title: jm.job_title,
      company: jm.company,
      job_url: jm.job_url,
    })
    const score = jm.match_score as number
    await query(
      `INSERT INTO ats_match_scores
         (job_id, candidate_id, score, grade, action, matched_skills, missing_skills)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       ON CONFLICT (job_id, candidate_id) DO UPDATE SET
         score = EXCLUDED.score, grade = EXCLUDED.grade, action = EXCLUDED.action,
         matched_skills = EXCLUDED.matched_skills, missing_skills = EXCLUDED.missing_skills,
         scored_at = NOW()`,
      [jobId, candidateId, score, gradeFromScore(score), jm.action, jm.matched_skills ?? [], jm.missing_skills ?? []]
    )
    matchCount++
  }
  console.log(`ATS job matches: ${matchCount} upserted`)

  // ── 5. Skill gap benchmark (for radar chart) ────────────────────────────
  const benchmark: Array<[string, number, number]> = [
    ['Go', 90, 70],
    ['TypeScript', 90, 85],
    ['NestJS', 85, 60],
    ['Docker', 85, 85],
    ['Kubernetes', 15, 75],
    ['AWS/GCP', 40, 80],
    ['GraphQL', 15, 60],
    ['Kafka', 15, 55],
  ]
  for (const [skill, have, market] of benchmark) {
    await query(
      `INSERT INTO skill_gap_benchmark (candidate_id, skill, have_pct, market_pct)
       VALUES ($1,$2,$3,$4)
       ON CONFLICT (candidate_id, skill) DO UPDATE SET have_pct = EXCLUDED.have_pct, market_pct = EXCLUDED.market_pct`,
      [candidateId, skill, have, market]
    )
  }
  console.log(`Skill gap benchmark: ${benchmark.length} skills`)

  console.log('\nSeed complete.')
}

main()
  .catch((err) => {
    console.error(err)
    process.exitCode = 1
  })
  .finally(() => pool.end())
