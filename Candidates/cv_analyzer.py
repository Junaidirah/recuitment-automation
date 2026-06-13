#!/usr/bin/env python3
"""
cv_analyzer.py — CV Analysis DB Writer
───────────────────────────────────────
Saves a Claude-generated analysis JSON into the job_tracker PostgreSQL DB.
The analysis itself is produced by Claude in the Cowork session, not an API call.

Workflow:
  1. Claude (Cowork) reads the profile + jobs and produces an analysis JSON
  2. Claude saves it to Candidates/Profiles/<name>_analysis_<date>.json
  3. This script writes that JSON to the database:
       candidates  →  upsert candidate row + skills
       ats_match_scores  →  upsert per-job match scores

Usage:
    # Save an analysis JSON to DB:
    python3 Candidates/cv_analyzer.py --save Candidates/Profiles/junaidi_rahmat_analysis_2026-06-12.json

    # Dry-run (print what would be written, no DB write):
    python3 Candidates/cv_analyzer.py --save path/to/analysis.json --dry-run

    # List existing analysis files:
    python3 Candidates/cv_analyzer.py --list

Requires:
    pip install psycopg2-binary python-dotenv --break-system-packages
    Config/.env with DB_HOST, DB_NAME, DB_USER, DB_PASSWORD
"""

import argparse
import json
import sys
from datetime import datetime
from pathlib import Path

BASE_DIR     = Path(__file__).parent.parent
CONFIG_DIR   = BASE_DIR / "Config"
PROFILES_DIR = Path(__file__).parent / "Profiles"

sys.path.insert(0, str(CONFIG_DIR))

# ─────────────────────────────────────────────────────────────────────────────
# DB SQL
# ─────────────────────────────────────────────────────────────────────────────

CANDIDATE_UPSERT = """
INSERT INTO candidates (
    name, email, phone, location, current_position, years_exp,
    cv_file_path, ats_score, ats_grade, profile_json,
    created_at, updated_at
)
VALUES (
    %(name)s, %(email)s, %(phone)s, %(location)s, %(current_position)s, %(years_exp)s,
    %(cv_file_path)s, %(ats_score)s, %(ats_grade)s, %(profile_json)s,
    NOW(), NOW()
)
ON CONFLICT (email)
DO UPDATE SET
    current_position = EXCLUDED.current_position,
    years_exp        = EXCLUDED.years_exp,
    ats_score        = EXCLUDED.ats_score,
    ats_grade        = EXCLUDED.ats_grade,
    profile_json     = EXCLUDED.profile_json,
    updated_at       = NOW()
RETURNING id
"""

SKILLS_INSERT = """
INSERT INTO skills (name) VALUES (%(name)s)
ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name
RETURNING id
"""

CANDIDATE_SKILL_INSERT = """
INSERT INTO candidate_skills (candidate_id, skill_id, skill_type)
VALUES (%(candidate_id)s, %(skill_id)s, %(skill_type)s)
ON CONFLICT (candidate_id, skill_id) DO NOTHING
"""

ATS_MATCH_UPSERT = """
INSERT INTO ats_match_scores (
    job_id, candidate_id, score, grade, action,
    matched_skills, missing_skills, scored_at
)
SELECT
    j.id, %(candidate_id)s::uuid, %(score)s, %(grade)s, %(action)s,
    %(matched_skills)s, %(missing_skills)s, NOW()
FROM jobs j
WHERE (j.job_url = %(job_url)s AND %(job_url)s IS NOT NULL AND %(job_url)s != '')
   OR (j.title    ILIKE %(title_pattern)s
   AND j.company  ILIKE %(company_pattern)s)
ORDER BY j.collected_date DESC
LIMIT 1
ON CONFLICT (job_id, candidate_id)
DO UPDATE SET
    score          = EXCLUDED.score,
    grade          = EXCLUDED.grade,
    action         = EXCLUDED.action,
    matched_skills = EXCLUDED.matched_skills,
    missing_skills = EXCLUDED.missing_skills,
    scored_at      = NOW()
RETURNING id
"""


def grade_for_score(score: int) -> str:
    if score >= 90: return "Excellent"
    if score >= 75: return "Good"
    if score >= 60: return "Average"
    return "Poor"


# ─────────────────────────────────────────────────────────────────────────────
# DB write
# ─────────────────────────────────────────────────────────────────────────────

def write_to_db(data: dict, dry_run: bool = False) -> dict:
    candidate  = data["candidate"]
    analysis   = data["analysis"]
    skills_raw = data.get("skills", {})

    if dry_run:
        print("\n[DRY RUN] Would write:")
        print(f"  Candidate : {candidate['name']} <{candidate.get('email')}>")
        print(f"  ATS Score : {analysis.get('ats_score')}/100 [{analysis.get('ats_grade')}]")
        tech = skills_raw.get("technical", [])
        soft = skills_raw.get("soft", [])
        print(f"  Skills    : {len(tech)} technical, {len(soft)} soft")
        matches = analysis.get("job_matches", [])
        apply_now = [m for m in matches if m.get("action") == "APPLY NOW"]
        print(f"  Job scores: {len(matches)} total, {len(apply_now)} APPLY NOW")
        return {"status": "dry_run"}

    try:
        from db_client import db_cursor, test_connection
    except ImportError:
        print("ERROR: db_client not found. Check CONFIG_DIR path.", file=sys.stderr)
        sys.exit(1)

    if not test_connection():
        print("ERROR: Cannot reach DB. Check Config/.env settings.", file=sys.stderr)
        sys.exit(1)

    stats = {"candidate_id": None, "skills_written": 0, "ats_scores_written": 0}

    with db_cursor() as cur:
        # 1. Upsert candidate
        cur.execute(CANDIDATE_UPSERT, {
            "name":             candidate["name"],
            "email":            candidate.get("email"),
            "phone":            candidate.get("phone"),
            "location":         candidate.get("location"),
            "current_position": candidate.get("current_role"),
            "years_exp":        candidate.get("years_exp"),
            "cv_file_path":     candidate.get("cv_file_path"),
            "ats_score":        analysis.get("ats_score"),
            "ats_grade":        analysis.get("ats_grade"),
            "profile_json":     json.dumps(data),
        })
        row = cur.fetchone()
        candidate_id = str(row[0])
        stats["candidate_id"] = candidate_id
        print(f"  ✓ Candidate upserted  → {candidate_id}")

        # 2. Upsert skills
        tech_skills = skills_raw.get("technical", [])
        soft_skills = skills_raw.get("soft", [])
        all_skills  = [(s, "technical") for s in tech_skills] + [(s, "soft") for s in soft_skills]

        for skill_name, skill_type in all_skills:
            cur.execute(SKILLS_INSERT, {"name": skill_name})
            skill_id = str(cur.fetchone()[0])
            cur.execute(CANDIDATE_SKILL_INSERT, {
                "candidate_id": candidate_id,
                "skill_id":     skill_id,
                "skill_type":   skill_type,
            })
            stats["skills_written"] += 1

        print(f"  ✓ Skills upserted     → {stats['skills_written']} rows")

        # 3. Upsert ATS match scores
        for match in analysis.get("job_matches", []):
            score    = match.get("match_score", 0)
            job_url  = match.get("job_url", "") or ""
            cur.execute(ATS_MATCH_UPSERT, {
                "candidate_id":    candidate_id,
                "score":           score,
                "grade":           grade_for_score(score),
                "action":          match.get("action", "REVIEW"),
                "matched_skills":  match.get("matched_skills", []),
                "missing_skills":  match.get("missing_skills", []),
                "job_url":         job_url or None,
                "title_pattern":   f"%{match.get('job_title', '')}%",
                "company_pattern": f"%{match.get('company', '')}%",
            })
            if cur.fetchone():
                stats["ats_scores_written"] += 1

        print(f"  ✓ ATS scores upserted → {stats['ats_scores_written']} rows")

    return stats


# ─────────────────────────────────────────────────────────────────────────────
# CLI
# ─────────────────────────────────────────────────────────────────────────────

def main():
    parser = argparse.ArgumentParser(
        description="Write Claude CV analysis JSON to PostgreSQL"
    )
    parser.add_argument("--save",    metavar="FILE", help="Path to analysis JSON to save")
    parser.add_argument("--list",    action="store_true", help="List analysis files in Profiles/")
    parser.add_argument("--dry-run", action="store_true", help="Preview only, no DB write")
    args = parser.parse_args()

    if args.list:
        files = sorted(PROFILES_DIR.glob("*_analysis_*.json"))
        if not files:
            print("No analysis files found in", PROFILES_DIR)
        for f in files:
            data = json.loads(f.read_text(encoding="utf-8"))
            cand = data.get("candidate", {})
            anl  = data.get("analysis", {})
            print(f"  {f.name}")
            print(f"    {cand.get('name')} · ATS {anl.get('ats_score')}/100 · {data.get('generated_at','')[:10]}")
        return

    if not args.save:
        parser.print_help()
        return

    path = Path(args.save)
    if not path.exists():
        print(f"ERROR: File not found: {path}", file=sys.stderr)
        sys.exit(1)

    print(f"📂 Loading: {path.name}")
    data = json.loads(path.read_text(encoding="utf-8"))

    mode = "DRY RUN" if args.dry_run else "WRITING TO DB"
    print(f"🗄  {mode}...")
    stats = write_to_db(data, dry_run=args.dry_run)

    if stats.get("status") != "dry_run":
        print(f"\n✅ Done.")
        print(f"   Candidate ID    : {stats['candidate_id']}")
        print(f"   Skills written  : {stats['skills_written']}")
        print(f"   ATS scores saved: {stats['ats_scores_written']}")


if __name__ == "__main__":
    main()
