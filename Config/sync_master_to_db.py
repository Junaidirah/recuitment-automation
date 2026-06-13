#!/usr/bin/env python3
"""
sync_master_to_db.py
────────────────────
One-time (and repeatable) migration of master_jobs.csv → PostgreSQL jobs table.

Usage:
    python3 sync_master_to_db.py                        # sync master_jobs.csv
    python3 sync_master_to_db.py --file path/to/file.csv
    python3 sync_master_to_db.py --dry-run              # preview without writing
    python3 sync_master_to_db.py --all                  # sync all CSVs in raw/

Run after: first-time DB setup, or whenever you want to backfill historical data.
The daily scraper writes directly to DB going forward (see process_jobs.py).
"""

import argparse
import csv
import os
import sys
from datetime import datetime
from pathlib import Path

# Allow importing db_client from same Config/ directory
sys.path.insert(0, str(Path(__file__).parent))
from db_client import db_cursor, test_connection

BASE = Path(__file__).parent.parent
MASTER_CSV = BASE / "Job_Postings" / "master_jobs.csv"
RAW_DIR    = BASE / "Job_Postings" / "raw"

# ── Field normalisation ───────────────────────────────────────────────────────

EMPLOYMENT_TYPE_MAP = {
    "full-time": "Full Time", "fulltime": "Full Time", "full time": "Full Time",
    "part-time": "Part Time", "parttime": "Part Time", "part time": "Part Time",
    "contract": "Contract",
    "internship": "Internship", "intern": "Internship", "magang": "Internship",
    "freelance": "Freelance",
}

def normalise_employment_type(raw: str) -> str | None:
    if not raw: return None
    return EMPLOYMENT_TYPE_MAP.get(raw.lower().strip(), raw.strip()[:50]) or None

def parse_date(raw: str):
    if not raw or not raw.strip(): return None
    for fmt in ('%Y-%m-%d', '%d/%m/%Y', '%m/%d/%Y', '%Y/%m/%d'):
        try: return datetime.strptime(raw.strip(), fmt).date()
        except ValueError: continue
    return None

def infer_work_type(location: str, title: str) -> str | None:
    combined = (location + " " + title).lower()
    if "remote" in combined: return "Remote"
    if "hybrid" in combined: return "Hybrid"
    return None

def row_to_job(row: dict) -> dict:
    """Map a master_jobs.csv row to the jobs table schema."""
    loc = row.get('location', '')
    title = row.get('job_title', '') or row.get('title', '')
    return {
        'external_id':     (row.get('job_id') or '')[:100] or None,
        'title':           title[:255],
        'company':         (row.get('company_name') or row.get('company', ''))[:255],
        'location':        loc[:255] or None,
        'work_type':       infer_work_type(loc, title),
        'employment_type': normalise_employment_type(row.get('employment_type', '')),
        'job_url':         row.get('apply_link') or row.get('job_url') or None,
        'source_platform': (row.get('source') or row.get('source_platform', ''))[:50] or None,
        'posted_date':     parse_date(row.get('posted_date', '')),
        'collected_date':  parse_date(row.get('collected_date', '')),
    }

# ── Core upsert ───────────────────────────────────────────────────────────────

UPSERT_SQL = """
INSERT INTO jobs (
    external_id, title, company, location, work_type,
    employment_type, job_url, source_platform, posted_date, collected_date
)
VALUES (
    %(external_id)s, %(title)s, %(company)s, %(location)s, %(work_type)s,
    %(employment_type)s, %(job_url)s, %(source_platform)s, %(posted_date)s, %(collected_date)s
)
ON CONFLICT (external_id, source_platform)
DO UPDATE SET
    title           = EXCLUDED.title,
    company         = EXCLUDED.company,
    location        = EXCLUDED.location,
    work_type       = COALESCE(EXCLUDED.work_type, jobs.work_type),
    employment_type = COALESCE(EXCLUDED.employment_type, jobs.employment_type),
    job_url         = COALESCE(EXCLUDED.job_url, jobs.job_url),
    posted_date     = COALESCE(EXCLUDED.posted_date, jobs.posted_date),
    collected_date  = GREATEST(EXCLUDED.collected_date, jobs.collected_date),
    updated_at      = NOW()
RETURNING id, xmax  -- xmax=0 means INSERT, else UPDATE
"""

def sync_csv(filepath: Path, dry_run: bool = False) -> dict:
    """Sync one CSV file into the jobs table. Returns stats dict."""
    if not filepath.exists():
        return {"error": f"File not found: {filepath}"}

    with open(filepath, newline='', encoding='utf-8') as f:
        rows = list(csv.DictReader(f))

    if not rows:
        return {"file": str(filepath), "total": 0, "inserted": 0, "updated": 0, "skipped": 0}

    jobs = []
    skipped = 0
    for row in rows:
        job = row_to_job(row)
        if not job['title'] or not job['company']:
            skipped += 1
            continue
        # Handle missing external_id — use URL hash as fallback key
        if not job['external_id']:
            import hashlib
            url = job.get('job_url') or ''
            job['external_id'] = hashlib.md5(
                (job['title'] + job['company'] + url).encode()
            ).hexdigest()[:32]
            if not job['source_platform']:
                job['source_platform'] = 'unknown'
        jobs.append(job)

    if dry_run:
        print(f"[DRY RUN] {filepath.name}: {len(jobs)} rows would be upserted, {skipped} skipped")
        for j in jobs[:3]:
            print(f"  → {j['title']} @ {j['company']} [{j['source_platform']}]")
        return {"file": str(filepath), "total": len(rows), "would_upsert": len(jobs), "skipped": skipped}

    inserted = updated = 0
    with db_cursor() as cur:
        for job in jobs:
            cur.execute(UPSERT_SQL, job)
            result = cur.fetchone()
            if result and result[1] == '0':
                inserted += 1
            else:
                updated += 1

    return {
        "file":     filepath.name,
        "total":    len(rows),
        "inserted": inserted,
        "updated":  updated,
        "skipped":  skipped,
    }

# ── CLI ───────────────────────────────────────────────────────────────────────

def main():
    parser = argparse.ArgumentParser(description="Sync master_jobs.csv → PostgreSQL")
    parser.add_argument('--file',    type=str, help="Path to a specific CSV to sync")
    parser.add_argument('--all',     action='store_true', help="Sync all CSVs in Job_Postings/raw/")
    parser.add_argument('--dry-run', action='store_true', help="Preview changes without writing")
    args = parser.parse_args()

    if not args.dry_run:
        print("Testing DB connection…")
        if not test_connection():
            print("ERROR: Cannot connect to database. Check Config/.env settings.")
            sys.exit(1)
        print("Connected ✓\n")

    files = []
    if args.file:
        files = [Path(args.file)]
    elif args.all:
        files = [MASTER_CSV] + sorted(RAW_DIR.glob("**/*.csv"))
    else:
        files = [MASTER_CSV]

    total_inserted = total_updated = total_skipped = 0
    for f in files:
        print(f"Syncing {f.name}…")
        result = sync_csv(f, dry_run=args.dry_run)
        if "error" in result:
            print(f"  SKIP: {result['error']}")
            continue
        ins = result.get('inserted', 0)
        upd = result.get('updated', 0)
        skp = result.get('skipped', 0)
        print(f"  ✓ {ins} inserted  {upd} updated  {skp} skipped")
        total_inserted += ins
        total_updated  += upd
        total_skipped  += skp

    print(f"\nDone. Total: {total_inserted} inserted  {total_updated} updated  {total_skipped} skipped")

if __name__ == '__main__':
    main()
