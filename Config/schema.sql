-- ============================================================
-- Job Application Tracker — PostgreSQL Schema
-- Connects master_jobs.csv pipeline → dashboard
-- ============================================================

-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- for fuzzy company/title search

-- ============================================================
-- LAYER 1: Job listings (populated by scraper pipeline)
-- ============================================================

CREATE TABLE IF NOT EXISTS jobs (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    external_id     VARCHAR(100),                -- original job_id from LinkedIn/Indeed
    title           VARCHAR(255) NOT NULL,
    company         VARCHAR(255) NOT NULL,
    industry        VARCHAR(100),
    location        VARCHAR(255),
    work_type       VARCHAR(50),                 -- Remote | Hybrid | Onsite
    employment_type VARCHAR(50),                 -- Full Time | Part Time | Contract | Internship | Freelance
    salary_min      INTEGER,
    salary_max      INTEGER,
    salary_currency VARCHAR(10) DEFAULT 'IDR',
    job_url         TEXT,
    source_platform VARCHAR(50),                 -- LinkedIn | Indeed | Jobstreet | etc.
    posted_date     DATE,
    collected_date  DATE,
    is_active       BOOLEAN DEFAULT TRUE,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE (external_id, source_platform)        -- prevent duplicate imports
);

CREATE INDEX idx_jobs_title    ON jobs USING GIN (title gin_trgm_ops);
CREATE INDEX idx_jobs_company  ON jobs USING GIN (company gin_trgm_ops);
CREATE INDEX idx_jobs_source   ON jobs (source_platform);
CREATE INDEX idx_jobs_collected ON jobs (collected_date DESC);

-- ============================================================
-- LAYER 2: Skills catalog
-- ============================================================

CREATE TABLE IF NOT EXISTS skills (
    id      UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name    VARCHAR(100) UNIQUE NOT NULL
);

CREATE TABLE IF NOT EXISTS job_skills (
    job_id   UUID REFERENCES jobs(id) ON DELETE CASCADE,
    skill_id UUID REFERENCES skills(id) ON DELETE CASCADE,
    PRIMARY KEY (job_id, skill_id)
);

-- ============================================================
-- LAYER 3: Candidates (from CV analysis pipeline)
-- ============================================================

CREATE TABLE IF NOT EXISTS candidates (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name            VARCHAR(255) NOT NULL,
    email           VARCHAR(255) UNIQUE,
    phone           VARCHAR(50),
    location        VARCHAR(255),
    current_position VARCHAR(255),
    years_exp       INTEGER,
    cv_file_path    TEXT,
    ats_score       INTEGER,
    ats_grade       VARCHAR(20),
    profile_json    JSONB,                       -- full profile blob from CV analysis
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS candidate_skills (
    candidate_id UUID REFERENCES candidates(id) ON DELETE CASCADE,
    skill_id     UUID REFERENCES skills(id) ON DELETE CASCADE,
    skill_type   VARCHAR(20) DEFAULT 'technical', -- technical | soft
    PRIMARY KEY (candidate_id, skill_id)
);

-- ============================================================
-- LAYER 4: Applications (user-driven tracking)
-- ============================================================

CREATE TYPE application_status AS ENUM (
    'Wishlist',
    'Preparing CV',
    'Applied',
    'HR Screening',
    'Technical Test',
    'Interview',
    'Final Interview',
    'Offer',
    'Accepted',
    'Rejected',
    'Ghosted',
    'Withdrawn'
);

CREATE TYPE application_method AS ENUM (
    'Easy Apply',
    'Company Website',
    'Email',
    'Referral',
    'Recruiter Outreach'
);

CREATE TABLE IF NOT EXISTS applications (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    job_id              UUID REFERENCES jobs(id) ON DELETE SET NULL,
    candidate_id        UUID REFERENCES candidates(id) ON DELETE CASCADE,

    -- status tracking
    status              application_status NOT NULL DEFAULT 'Applied',
    application_date    DATE NOT NULL DEFAULT CURRENT_DATE,
    last_status_update  DATE,

    -- application details
    application_method  application_method,
    source_platform     VARCHAR(50),
    notes               TEXT,

    created_at          TIMESTAMPTZ DEFAULT NOW(),
    updated_at          TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_applications_candidate ON applications (candidate_id);
CREATE INDEX idx_applications_status    ON applications (status);
CREATE INDEX idx_applications_date      ON applications (application_date DESC);
CREATE INDEX idx_applications_platform  ON applications (source_platform);

-- ============================================================
-- LAYER 5: Status history (audit trail)
-- ============================================================

CREATE TABLE IF NOT EXISTS application_status_history (
    id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    application_id UUID REFERENCES applications(id) ON DELETE CASCADE,
    from_status    application_status,
    to_status      application_status NOT NULL,
    changed_at     TIMESTAMPTZ DEFAULT NOW(),
    changed_by     VARCHAR(100),
    note           TEXT
);

-- ============================================================
-- LAYER 6: Recruiters
-- ============================================================

CREATE TABLE IF NOT EXISTS recruiters (
    id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    application_id UUID REFERENCES applications(id) ON DELETE CASCADE,
    name           VARCHAR(255),
    email          VARCHAR(255),
    linkedin       TEXT,
    first_contact  DATE,
    last_contact   DATE,
    response_days  INTEGER
);

-- ============================================================
-- LAYER 7: ATS match scores (from matching pipeline)
-- ============================================================

CREATE TABLE IF NOT EXISTS ats_match_scores (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    job_id          UUID REFERENCES jobs(id) ON DELETE CASCADE,
    candidate_id    UUID REFERENCES candidates(id) ON DELETE CASCADE,
    score           INTEGER NOT NULL,
    grade           VARCHAR(20),
    action          VARCHAR(20),                 -- APPLY NOW | REVIEW | SKIP
    title_pts       INTEGER,
    skills_pts      INTEGER,
    exp_pts         INTEGER,
    location_pts    INTEGER,
    recency_pts     INTEGER,
    matched_skills  TEXT[],
    missing_skills  TEXT[],
    scored_at       TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE (job_id, candidate_id)
);

CREATE INDEX idx_ats_candidate ON ats_match_scores (candidate_id, score DESC);
CREATE INDEX idx_ats_job       ON ats_match_scores (job_id, score DESC);

-- ============================================================
-- LAYER 7b: Skill gap benchmark (for ATS & Skills radar chart)
-- ============================================================

CREATE TABLE IF NOT EXISTS skill_gap_benchmark (
    id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    candidate_id UUID REFERENCES candidates(id) ON DELETE CASCADE,
    skill        VARCHAR(100) NOT NULL,
    have_pct     INTEGER NOT NULL,   -- candidate's strength in this skill (0-100)
    market_pct   INTEGER NOT NULL,   -- market demand for this skill (0-100)

    UNIQUE (candidate_id, skill)
);

-- ============================================================
-- LAYER 8: Analytics views
-- ============================================================

-- Application overview metrics
CREATE OR REPLACE VIEW v_application_overview AS
SELECT
    candidate_id,
    COUNT(*)                                                   AS total_applications,
    COUNT(*) FILTER (WHERE application_date >= date_trunc('week', CURRENT_DATE))   AS this_week,
    COUNT(*) FILTER (WHERE application_date >= date_trunc('month', CURRENT_DATE))  AS this_month,
    COUNT(*) FILTER (WHERE application_date >= date_trunc('year', CURRENT_DATE))   AS this_year,
    COUNT(*) FILTER (WHERE status NOT IN ('Rejected','Ghosted','Withdrawn','Accepted')) AS active,
    COUNT(*) FILTER (WHERE status = 'Rejected')                AS rejected,
    COUNT(*) FILTER (WHERE status = 'Ghosted' OR (status = 'Applied' AND (CURRENT_DATE - application_date) > 30)) AS ghosted,
    COUNT(*) FILTER (WHERE status IN ('HR Screening','Technical Test','Interview','Final Interview')) AS interviews,
    COUNT(*) FILTER (WHERE status IN ('Offer','Accepted'))     AS offers,
    COUNT(*) FILTER (WHERE status = 'Accepted')                AS accepted,
    ROUND(
        COUNT(*) FILTER (WHERE status IN ('HR Screening','Technical Test','Interview','Final Interview','Offer','Accepted'))::NUMERIC
        / NULLIF(COUNT(*),0) * 100, 1
    )                                                          AS response_rate_pct,
    ROUND(
        COUNT(*) FILTER (WHERE status = 'Ghosted' OR (status = 'Applied' AND (CURRENT_DATE - application_date) > 30))::NUMERIC
        / NULLIF(COUNT(*),0) * 100, 1
    )                                                          AS ghost_rate_pct,
    ROUND(
        COUNT(*) FILTER (WHERE status IN ('Offer','Accepted'))::NUMERIC
        / NULLIF(COUNT(*),0) * 100, 1
    )                                                          AS offer_rate_pct
FROM applications
WHERE status != 'Wishlist'
GROUP BY candidate_id;

-- Source effectiveness
CREATE OR REPLACE VIEW v_source_effectiveness AS
SELECT
    a.candidate_id,
    a.source_platform,
    COUNT(*)                                                   AS applications,
    COUNT(*) FILTER (WHERE a.status != 'Applied')              AS responses,
    COUNT(*) FILTER (WHERE a.status IN ('HR Screening','Technical Test','Interview','Final Interview','Offer','Accepted')) AS interviews,
    COUNT(*) FILTER (WHERE a.status IN ('Offer','Accepted'))   AS offers,
    ROUND(COUNT(*) FILTER (WHERE a.status IN ('Offer','Accepted'))::NUMERIC / NULLIF(COUNT(*),0)*100,1) AS success_rate_pct
FROM applications a
WHERE a.status != 'Wishlist'
GROUP BY a.candidate_id, a.source_platform;

-- Job title analytics
CREATE OR REPLACE VIEW v_title_analytics AS
SELECT
    a.candidate_id,
    j.title,
    COUNT(*)                                                   AS applications,
    COUNT(*) FILTER (WHERE a.status IN ('HR Screening','Technical Test','Interview','Final Interview','Offer','Accepted')) AS interviews,
    COUNT(*) FILTER (WHERE a.status IN ('Offer','Accepted'))   AS offers,
    ROUND(COUNT(*) FILTER (WHERE a.status IN ('Offer','Accepted'))::NUMERIC / NULLIF(COUNT(*),0)*100,1) AS success_rate_pct
FROM applications a
JOIN jobs j ON a.job_id = j.id
WHERE a.status != 'Wishlist'
GROUP BY a.candidate_id, j.title
ORDER BY applications DESC;

-- Company analytics
CREATE OR REPLACE VIEW v_company_analytics AS
SELECT
    a.candidate_id,
    j.company,
    COUNT(*)                                                   AS applications,
    COUNT(*) FILTER (WHERE a.status IN ('HR Screening','Technical Test','Interview','Final Interview','Offer','Accepted')) AS interviews,
    COUNT(*) FILTER (WHERE a.status IN ('Offer','Accepted'))   AS offers,
    ROUND(COUNT(*) FILTER (WHERE a.status IN ('Offer','Accepted'))::NUMERIC / NULLIF(COUNT(*),0)*100,1) AS response_rate_pct,
    ROUND(AVG(r.response_days),1)                              AS avg_response_days
FROM applications a
JOIN jobs j ON a.job_id = j.id
LEFT JOIN recruiters r ON r.application_id = a.id
WHERE a.status != 'Wishlist'
GROUP BY a.candidate_id, j.company;

-- Follow-up tracker
CREATE OR REPLACE VIEW v_followup_needed AS
SELECT
    a.id                AS application_id,
    a.candidate_id,
    j.title             AS job_title,
    j.company,
    a.application_date,
    (CURRENT_DATE - COALESCE(a.last_status_update, a.application_date)) AS waiting_days,
    a.source_platform
FROM applications a
JOIN jobs j ON a.job_id = j.id
WHERE a.status = 'Applied' AND (CURRENT_DATE - a.application_date) > 7
ORDER BY waiting_days DESC;

-- Interview funnel
CREATE OR REPLACE VIEW v_interview_funnel AS
SELECT
    candidate_id,
    COUNT(*)                                                    AS applications,
    COUNT(*) FILTER (WHERE status != 'Applied')                 AS responses,
    COUNT(*) FILTER (WHERE status IN ('HR Screening','Technical Test','Interview','Final Interview','Offer','Accepted')) AS hr_screening,
    COUNT(*) FILTER (WHERE status IN ('Technical Test','Interview','Final Interview','Offer','Accepted'))  AS technical_test,
    COUNT(*) FILTER (WHERE status IN ('Interview','Final Interview','Offer','Accepted'))                   AS technical_interview,
    COUNT(*) FILTER (WHERE status IN ('Final Interview','Offer','Accepted'))                               AS final_interview,
    COUNT(*) FILTER (WHERE status IN ('Offer','Accepted'))      AS offers,
    COUNT(*) FILTER (WHERE status = 'Accepted')                 AS accepted
FROM applications
WHERE status != 'Wishlist'
GROUP BY candidate_id;

-- ============================================================
-- LAYER 9: Triggers
-- ============================================================

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_jobs_updated        BEFORE UPDATE ON jobs        FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_candidates_updated  BEFORE UPDATE ON candidates  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_applications_updated BEFORE UPDATE ON applications FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Auto-log status changes
CREATE OR REPLACE FUNCTION log_status_change()
RETURNS TRIGGER AS $$
BEGIN
    IF OLD.status IS DISTINCT FROM NEW.status THEN
        INSERT INTO application_status_history (application_id, from_status, to_status)
        VALUES (NEW.id, OLD.status, NEW.status);
        NEW.last_status_update = CURRENT_DATE;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_status_history
    BEFORE UPDATE ON applications
    FOR EACH ROW EXECUTE FUNCTION log_status_change();

-- Auto-mark ghosted applications daily (run via pg_cron or Cloud Scheduler)
CREATE OR REPLACE FUNCTION mark_ghosted_applications()
RETURNS INTEGER AS $$
DECLARE updated_count INTEGER;
BEGIN
    UPDATE applications
    SET status = 'Ghosted', last_status_update = CURRENT_DATE
    WHERE status = 'Applied'
      AND (CURRENT_DATE - application_date) > 30;
    GET DIAGNOSTICS updated_count = ROW_COUNT;
    RETURN updated_count;
END;
$$ LANGUAGE plpgsql;

-- Auto-add newly collected jobs to the single candidate's pipeline as 'Wishlist'
CREATE OR REPLACE FUNCTION create_wishlist_application()
RETURNS TRIGGER AS $$
DECLARE cid UUID;
BEGIN
    SELECT id INTO cid FROM candidates LIMIT 1;
    IF cid IS NOT NULL THEN
        INSERT INTO applications (job_id, candidate_id, status, application_date, source_platform)
        VALUES (NEW.id, cid, 'Wishlist', COALESCE(NEW.collected_date, CURRENT_DATE), NEW.source_platform);
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_jobs_wishlist
    AFTER INSERT ON jobs
    FOR EACH ROW EXECUTE FUNCTION create_wishlist_application();
