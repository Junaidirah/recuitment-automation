# Prompt: Build Job Application Tracker Dashboard (Full-Stack — shadcn/ui + PostgreSQL Sync)

## Konteks Proyek

Ini adalah sistem Recruitment Agent milik **Junaidi Rahmat** (Bandung, Indonesia).
Root project: folder saat ini (`Recruitment-Agent/`).

Struktur yang sudah ada:
```
Recruitment-Agent/
├── Config/
│   ├── schema.sql              ← PostgreSQL schema lengkap (jobs, candidates, applications, ats_match_scores, views)
│   ├── db_client.py            ← Python DB helper (referensi koneksi)
│   ├── sync_master_to_db.py    ← sync master_jobs.csv → tabel jobs
│   ├── .env                    ← DB credentials (sudah ada, JANGAN di-commit)
│   └── .env.example
├── Job_Postings/
│   ├── master_jobs.csv         ← 116+ baris job data (sudah/akan disync ke tabel `jobs`)
│   └── raw/                    ← daily scrape CSVs
├── Candidates/
│   ├── Profiles/
│   │   ├── junaidi_rahmat_profile.json
│   │   └── junaidi_rahmat_analysis_2026-06-12.json   ← AI analysis (ats_score, skill_gap, job_matches)
│   └── cv_analyzer.py
├── Output/Applications/<company>_junaidi/match_summary.json  ← histori 19 lamaran nyata yang sudah dibuat
├── Dashboard/
│   └── JobTrackerDashboard.jsx ← komponen React referensi (mock data, plain Tailwind)
└── DASHBOARD_PROMPT.md         ← file ini
```

---

## Tugas

Bangun **dua package Node.js** di root project ini:

```
Recruitment-Agent/
├── server/                 ← BUAT INI — REST API + koneksi PostgreSQL (sync real-time)
└── dashboard-app/              ← BUAT INI — frontend React + shadcn/ui (elegant, modern)
```

`dashboard-app/` **tidak lagi bergantung pada mock data sebagai mode utama** — data diambil langsung dari `server/` yang query ke database `job_tracker` (schema di `Config/schema.sql`). Mock data tetap disediakan sebagai fallback opsional untuk dev offline (lihat §8).

---

## 1. Design & Style Guidelines — Elegant, Modern, shadcn/ui

Gunakan `web-artifacts-builder` skill sebagai basis setup (React + TS + Vite + Tailwind + shadcn/ui, 40+ komponen pre-installed). **Project ini bukan single-file HTML artifact** — jalankan hanya tahap *init* (`scripts/init-artifact.sh`) untuk scaffolding shadcn/Tailwind, lalu kembangkan sebagai aplikasi Vite multi-halaman normal dengan `npm run dev` / `npm run build`. Tidak perlu menjalankan `bundle-artifact.sh`.

### Hindari "AI Slop"
Sesuai panduan skill: **jangan** gunakan layout yang serba center-aligned, gradient ungu/pink di mana-mana, border-radius yang seragam di semua elemen, atau font Inter.

### Visual Language
- **Layout asimetris**: kombinasikan grid 2/3 + 1/3 (konten utama + side panel), bukan selalu grid 4 kolom simetris penuh.
- **Border radius hierarkis**: container besar (card section) `rounded-2xl`, elemen interaktif kecil (badge, button, chip) `rounded-md`/`rounded-full`. Jangan samakan semua jadi `rounded-xl`.
- **Shadow tipis & border halus** (`border-border/60`, `shadow-sm`) — hindari efek glassmorphism/gradient berat.
- **Aksen warna tunggal yang dipakai hemat**: base neutral `zinc`/`slate` (light & dark mode via shadcn theme tokens), satu warna brand (misal `indigo` atau `violet`) hanya untuk elemen kunci (active nav, primary button, garis chart utama). Status semantik pakai warna standar: `emerald` (positif/offer), `amber` (perlu follow-up), `red` (rejected/ghosted), `sky`/`violet` (in-progress).
- **Data-dense, bukan kosong**: metric cards menampilkan angka besar + label kecil + delta/sub-label, bukan whitespace berlebihan.

### Typography
- Body & UI: **"Geist Sans"** atau **"Plus Jakarta Sans"** (via `@fontsource` atau Google Fonts) — bukan Inter.
- Angka/metric/ATS score/tabel numerik: gunakan font monospace seperti **"Geist Mono"** atau **"JetBrains Mono"** untuk kesan "data dashboard" yang presisi.

### Dark Mode
- Implementasikan theme provider sederhana (`src/components/theme-provider.tsx`, pattern shadcn) dengan toggle di Header (`lucide-react` `Sun`/`Moon` icon + shadcn `DropdownMenu` atau `Button` toggle). Gunakan CSS variables shadcn (`--background`, `--foreground`, dll) di `index.css` untuk light & dark.

### shadcn/ui Components yang Dipakai
Install via `npx shadcn@latest add <name>`:
```
sidebar card table badge tabs sheet select input button separator
tooltip hover-card alert dropdown-menu avatar skeleton progress
chart scroll-area breadcrumb dialog sonner label
```
- **Sidebar**: gunakan komponen `sidebar` (SidebarProvider/Sidebar/SidebarMenu) untuk navigasi utama — collapsible, dengan ikon `lucide-react` per menu.
- **Chart**: bungkus Recharts dengan `ChartContainer`/`ChartTooltip`/`ChartConfig` dari komponen `chart` shadcn agar warna konsisten dengan theme tokens.
- **Sheet**: untuk detail panel slide-in di halaman Applications.
- **Alert**: untuk banner follow-up amber di halaman Follow-ups.
- **Sonner**: toast notifikasi (misal saat "Copy follow-up email" berhasil).
- **Skeleton**: loading state untuk semua card/table saat fetch dari API.

---

## 2. Tech Stack

### `dashboard-app/` (frontend)
```json
{
  "dependencies": {
    "react": "^18",
    "react-dom": "^18",
    "react-router-dom": "^6",
    "@tanstack/react-query": "^5",
    "@tanstack/react-table": "^8",
    "recharts": "^2",
    "axios": "^1",
    "date-fns": "^3",
    "lucide-react": "^0.383.0",
    "clsx": "^2",
    "tailwind-merge": "^2",
    "class-variance-authority": "^0.7",
    "sonner": "^1"
  },
  "devDependencies": {
    "typescript": "^5",
    "vite": "^5",
    "@vitejs/plugin-react": "^4",
    "tailwindcss": "^3",
    "autoprefixer": "^10",
    "postcss": "^8",
    "@types/react": "^18",
    "@types/react-dom": "^18"
  }
}
```
(Plus seluruh dependency Radix UI yang dibawa oleh shadcn components.)

### `server/` (backend API)
```json
{
  "dependencies": {
    "express": "^4",
    "cors": "^2",
    "dotenv": "^16",
    "pg": "^8",
    "zod": "^3"
  },
  "devDependencies": {
    "typescript": "^5",
    "tsx": "^4",
    "@types/express": "^4",
    "@types/cors": "^2",
    "@types/node": "^20",
    "@types/pg": "^8"
  }
}
```

---

## 3. Struktur Folder

### `server/`
```
server/
├── package.json
├── tsconfig.json
├── .env                      ← copy/extend dari Config/.env (DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD, DB_SSLMODE, CANDIDATE_EMAIL, PORT)
├── .env.example
└── src/
    ├── index.ts               ← Express app + route mounting + CORS
    ├── db.ts                  ← pg Pool, helper `query()`, `getCandidateId()`
    ├── routes/
    │   ├── overview.ts        → GET /api/overview
    │   ├── applications.ts    → GET /api/applications, GET /api/applications/:id, PATCH /api/applications/:id/status
    │   ├── funnel.ts           → GET /api/funnel
    │   ├── sources.ts          → GET /api/sources
    │   ├── weekly.ts           → GET /api/weekly
    │   ├── ats.ts               → GET /api/ats/top
    │   ├── skills.ts            → GET /api/skills/gap
    │   ├── followups.ts         → GET /api/followups
    │   └── candidate.ts         → GET /api/candidate
    ├── types.ts                ← shared response types (mirror dashboard-app/src/types/index.ts)
    └── scripts/
        └── seed.ts             ← backfill DB dari file JSON existing (lihat §4.3)
```

### `dashboard-app/`
```
dashboard-app/
├── package.json
├── vite.config.ts
├── index.html
├── tsconfig.json
├── tailwind.config.js
├── postcss.config.js
├── components.json            ← shadcn config
├── .env / .env.example
└── src/
    ├── main.tsx
    ├── App.tsx                 ← Router + QueryClientProvider + ThemeProvider
    ├── index.css               ← Tailwind + shadcn CSS variables (light/dark)
    ├── api/
    │   ├── client.ts           ← axios instance + apiGet, fallback ke mock
    │   └── mockData.ts          ← fallback data (derived dari hasil seed, lihat §8)
    ├── components/
    │   ├── theme-provider.tsx
    │   ├── layout/
    │   │   ├── AppSidebar.tsx   ← shadcn `sidebar`
    │   │   └── Header.tsx       ← breadcrumb + theme toggle + candidate avatar
    │   ├── charts/
    │   │   ├── FunnelChart.tsx
    │   │   ├── SourceChart.tsx
    │   │   ├── WeeklyChart.tsx
    │   │   └── SkillRadar.tsx
    │   ├── cards/
    │   │   ├── MetricCard.tsx
    │   │   └── ATSScoreRing.tsx
    │   ├── ui/                  ← shadcn generated components (button, card, table, sheet, ...)
    │   └── StatusBadge.tsx
    ├── pages/
    │   ├── Overview.tsx
    │   ├── Applications.tsx
    │   ├── Analytics.tsx
    │   ├── ATSSkills.tsx
    │   └── Followups.tsx
    ├── hooks/
    │   └── useApi.ts            ← React Query hooks per endpoint
    └── types/
        └── index.ts
```

---

## 4. Database — Koneksi & Sinkronisasi

### 4.1 Koneksi
`server/src/db.ts` membuat `pg.Pool` menggunakan env vars yang sama dengan `Config/.env`:
```ts
import { Pool } from 'pg'

export const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 5432),
  database: process.env.DB_NAME || 'job_tracker',
  user: process.env.DB_USER || 'tracker_user',
  password: process.env.DB_PASSWORD,
  ssl: process.env.DB_SSLMODE === 'require' ? { rejectUnauthorized: false } : undefined,
})

export async function query<T = any>(sql: string, params: any[] = []): Promise<T[]> {
  const { rows } = await pool.query(sql, params)
  return rows
}

// Single-user system → resolve candidate by email once, cache in memory
let candidateId: string | null = null
export async function getCandidateId(): Promise<string> {
  if (candidateId) return candidateId
  const rows = await query<{ id: string }>(
    'SELECT id FROM candidates WHERE email = $1 LIMIT 1',
    [process.env.CANDIDATE_EMAIL]
  )
  if (!rows.length) throw new Error('Candidate not found — run seed script first')
  candidateId = rows[0].id
  return candidateId
}
```

### 4.2 Extension Schema — Skill Gap Benchmark
Tabel `skill_gap` di chart radar membutuhkan dua angka per skill (`have` vs `market`) yang tidak ada secara langsung di schema asli. Tambahkan tabel kecil berikut ke `Config/schema.sql` (Layer 7b):

```sql
-- ============================================================
-- LAYER 7b: Skill gap benchmark (untuk radar chart ATS & Skills)
-- ============================================================
CREATE TABLE IF NOT EXISTS skill_gap_benchmark (
    id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    candidate_id UUID REFERENCES candidates(id) ON DELETE CASCADE,
    skill        VARCHAR(100) NOT NULL,
    have_pct     INTEGER NOT NULL,   -- seberapa kuat kandidat di skill ini (0-100)
    market_pct   INTEGER NOT NULL,   -- permintaan market untuk skill ini (0-100)
    UNIQUE (candidate_id, skill)
);
```
Diisi oleh seed script dari `analysis.skill_gap` (kategori `strong` / `needs_improvement` / `missing_high_demand`).

### 4.3 Seed Script — Backfill Data Nyata
`server/src/scripts/seed.ts` (jalankan sekali: `npm run seed`) mengisi database dari file-file yang sudah ada di project ini — **tidak ada data fiktif**:

1. **Candidate** ← `Candidates/Profiles/junaidi_rahmat_profile.json` + `junaidi_rahmat_analysis_2026-06-12.json`
   - Upsert ke `candidates` (by `email`): `name`, `email`, `phone`, `location`, `current_position` (= `current_role`), `years_exp` (= `years_of_experience`), `ats_score`, `ats_grade`, `profile_json` = seluruh isi file analysis.
2. **Candidate skills** ← `skills.technical[]` dari profile → upsert ke `skills`, lalu `candidate_skills` (skill_type='technical').
3. **Applications** ← satu baris per folder `Output/Applications/<slug>/match_summary.json` (19 folder):
   - Cari/insert `jobs` row berdasarkan `company_name` + `job_title` (gunakan `pg_trgm` similarity untuk match ke data hasil `sync_master_to_db.py`; jika tidak ketemu, insert baru dengan `source_platform` dari `apply_link` domain).
   - Insert `applications`: `candidate_id`, `job_id`, `application_date` = `generated_date`, `status = 'Applied'` (default — bisa diubah lewat dashboard nantinya), `application_method` default `'Company Website'`, `source_platform` dari job.
   - Insert `ats_match_scores`: `score` = `match_score`, `title_pts/skills_pts/exp_pts/location_pts/recency_pts` = `score_breakdown.*`, `matched_skills`, `missing_skills`, `grade` (≥90 'Excellent', ≥80 'Strong', ≥70 'Good', else 'Fair'), `action` (≥80 'APPLY NOW', ≥65 'REVIEW', else 'SKIP').
4. **Top job matches (belum dilamar)** ← `analysis.job_matches[]` (15 entri) → find/insert `jobs` + insert `ats_match_scores` untuk job yang belum punya baris `applications` (memberi data tambahan ke tabel "Top ATS Matches").
5. **Skill gap benchmark** ← `analysis.skill_gap`:
   - `strong[]` → `have_pct: 90`
   - `needs_improvement[]` → `have_pct: 45`
   - `missing_high_demand[]` → `have_pct: 10`
   - `market_pct` per skill: gunakan estimasi referensi (Go 70, TypeScript 85, NestJS 60, PostgreSQL 80, Redis 65, Docker 85, Kubernetes 75, AWS/GCP 80, GraphQL 60, Kafka 55) — pilih 8 skill paling relevan untuk radar chart.

Jalankan setelah `sync_master_to_db.py` agar tabel `jobs` sudah terisi:
```bash
cd Config && python3 sync_master_to_db.py
cd ../server && npm run seed
```

---

## 5. REST API — Endpoints & Query

Semua endpoint mengembalikan `{ data: T, meta?: { total, page } }`. `candidateId` diresolve sekali via `getCandidateId()`.

### `GET /api/overview`
```sql
SELECT * FROM v_application_overview WHERE candidate_id = $1;
```

### `GET /api/applications`
```sql
SELECT
  a.id, j.company, j.title, a.status, a.application_date,
  a.source_platform AS platform,
  COALESCE(ams.score, 0) AS ats_score,
  (CURRENT_DATE - COALESCE(a.last_status_update, a.application_date)) AS days_since_update,
  (a.status = 'Ghosted') AS is_ghosted,
  (a.status = 'Applied' AND (CURRENT_DATE - a.application_date) > 7) AS needs_followup,
  j.job_url, a.notes
FROM applications a
JOIN jobs j ON j.id = a.job_id
LEFT JOIN ats_match_scores ams ON ams.job_id = a.job_id AND ams.candidate_id = a.candidate_id
WHERE a.candidate_id = $1
ORDER BY a.application_date DESC;
```

### `GET /api/applications/:id`
Baris di atas (filter `a.id = $2`) + status history:
```sql
SELECT from_status, to_status, changed_at, note
FROM application_status_history
WHERE application_id = $1
ORDER BY changed_at;
```

### `PATCH /api/applications/:id/status`
Body `{ status: ApplicationStatus, note?: string }` → `UPDATE applications SET status = $1 WHERE id = $2` (trigger `trg_status_history` otomatis mencatat history).

### `GET /api/funnel`
```sql
SELECT * FROM v_interview_funnel WHERE candidate_id = $1;
```
Transform satu baris hasil menjadi array `{ stage, count }[]`:
```ts
const stages = ['applications','responses','hr_screening','technical_test','technical_interview','final_interview','offers','accepted']
const labels = ['Applied','Responded','HR Screening','Technical Test','Interview','Final Interview','Offer','Accepted']
```

### `GET /api/sources`
```sql
SELECT source_platform AS platform, applications, responses, interviews, offers
FROM v_source_effectiveness WHERE candidate_id = $1;
```

### `GET /api/weekly`
```sql
SELECT
  to_char(date_trunc('week', application_date), 'Mon "W"') || ceil(extract(day from application_date)::int / 7.0) AS week,
  COUNT(*) AS applied,
  COUNT(*) FILTER (WHERE status != 'Applied') AS responses
FROM applications
WHERE candidate_id = $1
GROUP BY date_trunc('week', application_date)
ORDER BY date_trunc('week', application_date) DESC
LIMIT 6;
```
(Reverse hasil di server agar urut kronologis ascending sebelum dikirim ke chart.)

### `GET /api/ats/top`
```sql
SELECT j.title AS job_title, j.company, j.job_url,
       ams.score AS match_score, ams.grade, ams.action,
       ams.matched_skills, ams.missing_skills
FROM ats_match_scores ams
JOIN jobs j ON j.id = ams.job_id
WHERE ams.candidate_id = $1
ORDER BY ams.score DESC
LIMIT 10;
```

### `GET /api/skills/gap`
```sql
SELECT skill, have_pct AS have, market_pct AS market
FROM skill_gap_benchmark
WHERE candidate_id = $1
ORDER BY market_pct DESC;
```

### `GET /api/followups`
```sql
SELECT job_title, company, application_date, waiting_days AS days_waiting, source_platform AS platform
FROM v_followup_needed WHERE candidate_id = $1
ORDER BY waiting_days DESC;
```

### `GET /api/candidate`
```sql
SELECT name, current_position AS current_role, location, ats_score, ats_grade, years_exp, profile_json
FROM candidates WHERE id = $1;
```
Server memetakan field tambahan dari `profile_json`:
```ts
{
  ...row,
  skills: profile_json.skills.technical,
  strengths: profile_json.analysis.strengths,
  improvements: profile_json.analysis.improvements,
  recommended_titles: profile_json.analysis.recommended_titles,
  career_advice: profile_json.analysis.career_advice,
}
```

---

## 6. Tipe Data

```ts
// dashboard-app/src/types/index.ts (mirror di server/src/types.ts)
export type ApplicationStatus =
  | 'Wishlist' | 'Preparing CV' | 'Applied'
  | 'HR Screening' | 'Technical Test' | 'Interview'
  | 'Final Interview' | 'Offer' | 'Accepted'
  | 'Rejected' | 'Ghosted' | 'Withdrawn'

export type ApplicationMethod =
  | 'Easy Apply' | 'Company Website' | 'Email'
  | 'Referral' | 'Recruiter Outreach'

// Mapping ke shadcn Badge variant + warna semantik (gunakan token theme, bukan hardcode hex)
export const STATUS_VARIANT: Record<ApplicationStatus, { variant: 'default'|'secondary'|'outline'|'destructive', className?: string }> = {
  'Wishlist':         { variant: 'outline' },
  'Preparing CV':     { variant: 'secondary' },
  'Applied':          { variant: 'secondary', className: 'bg-sky-500/10 text-sky-600 dark:text-sky-400' },
  'HR Screening':     { variant: 'secondary', className: 'bg-violet-500/10 text-violet-600 dark:text-violet-400' },
  'Technical Test':   { variant: 'secondary', className: 'bg-amber-500/10 text-amber-600 dark:text-amber-400' },
  'Interview':        { variant: 'secondary', className: 'bg-orange-500/10 text-orange-600 dark:text-orange-400' },
  'Final Interview':  { variant: 'secondary', className: 'bg-pink-500/10 text-pink-600 dark:text-pink-400' },
  'Offer':            { variant: 'secondary', className: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' },
  'Accepted':         { variant: 'default',   className: 'bg-emerald-600 text-white' },
  'Rejected':         { variant: 'destructive' },
  'Ghosted':          { variant: 'outline',   className: 'text-muted-foreground' },
  'Withdrawn':        { variant: 'outline' },
}
```

Tipe response API sama persis dengan §5 (gunakan tipe `Overview`, `Application`, `FunnelStage`, `SourceRow`, `WeeklyRow`, `ATSMatch`, `SkillGapRow`, `Followup`, `Candidate` — definisikan langsung dari shape query di atas).

---

## 7. Halaman & Fitur Detail

### 1. Overview (`/`)
- **4 `MetricCard`** (shadcn `Card`) dalam grid `md:grid-cols-4`: Total Applied, Active, Response Rate %, Offers — tiap card pakai font mono untuk angka besar.
- **Pie chart** (shadcn `chart` + Recharts `PieChart`): breakdown Active / Rejected / Ghosted / Offered.
- **Line chart**: weekly applied vs responses (6 minggu terakhir) dari `/api/weekly`.
- **Kanban mini** (horizontal `ScrollArea`): kolom Applied → HR Screening → Technical Test → Interview → Final Interview → Offer → Accepted, tiap card menampilkan company, title, `StatusBadge`/ATS score chip, dan "Nd waiting".

### 2. Applications (`/applications`)
- **`@tanstack/react-table`** + shadcn `Table`: Company, Role, Platform, Date, Days, ATS Score, Status (badge).
- **Filter bar**: shadcn `Select` (status, platform) + `Input` (search company/role) + `Button` sort toggle (date / ATS / days).
- Klik row → buka `Sheet` (slide-in kanan): job URL, notes, status history timeline (dari `/api/applications/:id`), dan dropdown untuk update status via `PATCH /api/applications/:id/status`.

### 3. Analytics (`/analytics`)
- **Interview funnel**: horizontal bar (shadcn `chart`) dengan label persentase konversi per stage dari `/api/funnel`.
- **Source effectiveness**: grouped bar (applied/responses/interviews/offers) per platform dari `/api/sources`.
- **3 rate cards**: Response Rate, Ghost Rate, Offer Rate dari `/api/overview`.
- **Best performing titles**: bar chart dari agregasi `v_title_analytics` (tambahkan endpoint `GET /api/titles` opsional).

### 4. ATS & Skills (`/ats`)
- **Profile card**: nama, role, `ATSScoreRing` (donut SVG/Recharts, skor dari `/api/candidate`), skill chips (`Badge` outline).
- **Score distribution**: bar chart bucket (90-100 / 80-89 / 70-79 / <70) — hitung dari `ats_match_scores` (tambahkan endpoint `GET /api/ats/distribution` atau hitung di klien dari `/api/ats/top` + applications).
- **Skill gap radar** (`SkillRadar`): overlay "Kamu" vs "Market Demand" dari `/api/skills/gap`.
- **Top matches table**: sortable, kolom Company, Role, Score, Action (`Badge` — emerald untuk APPLY NOW, amber REVIEW, muted SKIP), matched skills (`HoverCard` menampilkan matched + missing skills).

### 5. Follow-ups (`/followups`)
- **`Alert`** (variant amber/warning) jika ada lamaran > 7 hari tanpa kabar — dari `/api/followups`.
- **Table** semua aplikasi yang butuh follow-up: Company, Role, Applied Date, Days Waiting, Platform.
- **Tombol copy** per row (lucide `Copy` icon) → generate template email follow-up ke clipboard + `sonner` toast konfirmasi.

---

## 8. Mode Mock (Fallback Opsional)

`dashboard-app/src/api/client.ts`:
```ts
const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

export async function apiGet<T>(endpoint: string): Promise<T> {
  if (USE_MOCK) return getMockData(endpoint) as T
  const res = await axios.get(`${import.meta.env.VITE_API_URL}${endpoint}`)
  return res.data
}
```
`.env.example`:
```
VITE_API_URL=http://localhost:3001
VITE_USE_MOCK=false
```
`src/api/mockData.ts` berisi snapshot statis hasil seed (export dari DB sekali via `psql -c "\copy ..."` atau salin manual dari response API) — hanya untuk dev tanpa koneksi DB.

---

## 9. Cara Build & Run

```bash
# 1. Setup database (sekali)
cd Recruitment-Agent/Config
python3 sync_master_to_db.py

# 2. Backend API
cd ../server
cp .env.example .env   # isi sesuai Config/.env
npm install
npm run seed           # backfill candidate, applications, ats_match_scores, skill_gap_benchmark
npm run dev            # http://localhost:3001

# 3. Frontend dashboard (terminal lain)
cd ../dashboard-app
npm install
npm run dev            # http://localhost:5173
npm run build          # production build ke dist/
npm run preview
```

---

## Referensi

`Dashboard/JobTrackerDashboard.jsx` adalah referensi shape data & fitur (mock, plain Tailwind) — gunakan sebagai panduan fungsional, **bangun ulang** dengan shadcn/ui + arsitektur multi-file di atas, dan **hubungkan ke API nyata** alih-alih mock.

---

## Checklist

- [ ] `Config/schema.sql` — tambah tabel `skill_gap_benchmark` (§4.2)
- [ ] `server/` — package.json, tsconfig, `src/db.ts`, semua routes (§5)
- [ ] `server/src/scripts/seed.ts` — backfill dari profile/analysis/match_summary JSON (§4.3)
- [ ] `server/.env.example`
- [ ] `dashboard-app/` — scaffold via web-artifacts-builder init script (shadcn/ui + Tailwind siap)
- [ ] `dashboard-app/src/components/theme-provider.tsx` + dark mode toggle di Header
- [ ] `src/types/index.ts` — semua tipe data + `STATUS_VARIANT`
- [ ] `src/api/client.ts` + `mockData.ts` (fallback)
- [ ] `src/hooks/useApi.ts` — React Query hooks per endpoint
- [ ] AppSidebar (shadcn `sidebar`) + Header (breadcrumb, theme toggle, avatar)
- [ ] 5 halaman lengkap sesuai §7, semua chart via shadcn `chart` wrapper
- [ ] Responsive (mobile-friendly minimum 768px+)
- [ ] `npm run seed` berhasil mengisi DB, `/api/overview` mengembalikan data nyata (bukan nol semua)
- [ ] `npm run build` (server & dashboard) berhasil tanpa error