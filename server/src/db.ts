import { Pool, types } from 'pg'
import 'dotenv/config'

// BIGINT (COUNT) and NUMERIC (ROUND) come back as strings by default — parse as numbers.
types.setTypeParser(20, (val) => parseInt(val, 10))
types.setTypeParser(1700, (val) => parseFloat(val))

export const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 5432),
  database: process.env.DB_NAME || 'postgres',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
  ssl: process.env.DB_SSLMODE === 'require' ? { rejectUnauthorized: false } : undefined,
})

export async function query<T = any>(sql: string, params: any[] = []): Promise<T[]> {
  const { rows } = await pool.query(sql, params)
  return rows as T[]
}

export async function queryOne<T = any>(sql: string, params: any[] = []): Promise<T | null> {
  const rows = await query<T>(sql, params)
  return rows[0] ?? null
}

// Single-user system → resolve candidate by email once, cache in memory
let candidateId: string | null = null

export async function getCandidateId(): Promise<string> {
  if (candidateId) return candidateId
  const row = await queryOne<{ id: string }>(
    'SELECT id FROM candidates WHERE email = $1 LIMIT 1',
    [process.env.CANDIDATE_EMAIL]
  )
  if (!row) throw new Error('Candidate not found — run `npm run seed` first')
  candidateId = row.id
  return candidateId
}
