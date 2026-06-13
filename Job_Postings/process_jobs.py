#!/usr/bin/env python3
"""
Daily Tech Job Scraper - Job Processing Script
Handles deduplication, CSV storage, and summary reporting.
Also writes new jobs to PostgreSQL when DB_HOST is configured.

Usage: python3 process_jobs.py --input <json_file> --source <linkedin|indeed> --date <YYYY-MM-DD>
       python3 process_jobs.py --input file.json --source linkedin --no-db   # CSV only
"""

import argparse
import csv
import json
import os
import sys
from datetime import datetime
from pathlib import Path

BASE_DIR = Path(__file__).parent
RAW_DIR = BASE_DIR / "raw"
MASTER_CSV = BASE_DIR / "master_jobs.csv"
CONFIG_DIR = BASE_DIR.parent / "Config"

# ── Optional DB integration ───────────────────────────────────────────────────
# Loads db_client only if Config/.env has DB_HOST set
def _try_load_db():
    env_file = CONFIG_DIR / ".env"
    if not env_file.exists():
        return None
    try:
        from dotenv import load_dotenv
        load_dotenv(env_file)
        if not os.getenv('DB_HOST'):
            return None
        sys.path.insert(0, str(CONFIG_DIR))
        from db_client import db_cursor, test_connection
        if test_connection():
            return db_cursor
        return None
    except Exception:
        return None

MASTER_FIELDS = [
    "job_id", "job_title", "company_name", "location", "employment_type",
    "posted_date", "apply_link", "source", "collected_date"
]


def load_master_keys():
    """Load existing dedup keys from master CSV."""
    keys = set()
    if not MASTER_CSV.exists():
        return keys
    with open(MASTER_CSV, newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for row in reader:
            key = make_key(row)
            if key:
                keys.add(key)
    return keys


def make_key(job: dict) -> str:
    """Create dedup key from company + title + apply_link."""
    company = (job.get("company_name") or "").strip().lower()
    title = (job.get("job_title") or "").strip().lower()
    link = (job.get("apply_link") or "").strip().lower()
    return f"{company}||{title}||{link}"


def normalize_linkedin(raw: dict) -> dict:
    """Normalize a LinkedIn job record."""
    return {
        "job_id": raw.get("id") or raw.get("jobId") or "",
        "job_title": raw.get("title") or raw.get("jobTitle") or "",
        "company_name": raw.get("companyName") or raw.get("company", {}).get("name", "") if isinstance(raw.get("company"), dict) else raw.get("companyName", ""),
        "location": raw.get("location") or "",
        "employment_type": raw.get("employmentType") or raw.get("jobType") or "",
        "posted_date": raw.get("postedAt") or raw.get("publishedAt") or raw.get("listedAt") or "",
        "apply_link": raw.get("jobUrl") or raw.get("applyUrl") or raw.get("url") or "",
        "source": "LinkedIn",
        "collected_date": datetime.now().strftime("%Y-%m-%d"),
    }


def normalize_indeed(raw: dict) -> dict:
    """Normalize an Indeed job record."""
    return {
        "job_id": raw.get("jobId") or raw.get("id") or "",
        "job_title": raw.get("title") or raw.get("jobTitle") or "",
        "company_name": raw.get("company") or raw.get("companyName") or "",
        "location": raw.get("location") or raw.get("formattedLocation") or "",
        "employment_type": raw.get("jobType") or raw.get("employmentType") or "",
        "posted_date": raw.get("date") or raw.get("postedAt") or raw.get("datePosted") or "",
        "apply_link": raw.get("url") or raw.get("applyLink") or raw.get("jobUrl") or "",
        "source": "Indeed",
        "collected_date": datetime.now().strftime("%Y-%m-%d"),
    }


def append_to_master(jobs: list):
    """Append new jobs to master CSV."""
    file_exists = MASTER_CSV.exists()
    with open(MASTER_CSV, "a", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=MASTER_FIELDS, extrasaction="ignore")
        if not file_exists:
            writer.writeheader()
        writer.writerows(jobs)


def save_daily_csv(jobs: list, source: str, date_str: str):
    """Save jobs to dated source CSV."""
    RAW_DIR.mkdir(parents=True, exist_ok=True)
    filename = RAW_DIR / f"{date_str}_{source.lower()}.csv"
    file_exists = filename.exists()
    with open(filename, "a", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=MASTER_FIELDS, extrasaction="ignore")
        if not file_exists:
            writer.writeheader()
        writer.writerows(jobs)
    return str(filename)


DB_UPSERT_SQL = """
INSERT INTO jobs (
    external_id, title, company, location, work_type,
    employment_type, job_url, source_platform, posted_date, collected_date
) VALUES (
    %(external_id)s, %(title)s, %(company)s, %(location)s, %(work_type)s,
    %(employment_type)s, %(job_url)s, %(source_platform)s, %(posted_date)s, %(collected_date)s
)
ON CONFLICT (external_id, source_platform) DO UPDATE SET
    title          = EXCLUDED.title,
    company        = EXCLUDED.company,
    location       = COALESCE(EXCLUDED.location, jobs.location),
    job_url        = COALESCE(EXCLUDED.job_url, jobs.job_url),
    collected_date = GREATEST(EXCLUDED.collected_date, jobs.collected_date),
    updated_at     = NOW()
RETURNING id
"""

def _job_to_db_row(job: dict) -> dict:
    """Convert normalized job dict to DB insert params."""
    import hashlib
    ext_id = job.get("job_id") or hashlib.md5(
        (job["job_title"] + job["company_name"] + (job.get("apply_link") or "")).encode()
    ).hexdigest()[:32]
    loc = job.get("location") or ""
    work_type = "Remote" if "remote" in loc.lower() else "Hybrid" if "hybrid" in loc.lower() else None
    posted_raw = job.get("posted_date") or ""
    posted = None
    for fmt in ('%Y-%m-%d', '%d/%m/%Y', '%m/%d/%Y'):
        try:
            from datetime import datetime as dt
            posted = dt.strptime(posted_raw.strip(), fmt).date()
            break
        except Exception:
            pass
    return {
        "external_id":     str(ext_id)[:100],
        "title":           job["job_title"][:255],
        "company":         job["company_name"][:255],
        "location":        loc[:255] or None,
        "work_type":       work_type,
        "employment_type": None,
        "job_url":         (job.get("apply_link") or "")[:2048] or None,
        "source_platform": job.get("source", "")[:50] or None,
        "posted_date":     posted,
        "collected_date":  job.get("collected_date") or datetime.now().strftime("%Y-%m-%d"),
    }


def write_to_db(new_jobs: list, db_cursor_fn) -> int:
    """Upsert new jobs into PostgreSQL. Returns count written."""
    written = 0
    try:
        with db_cursor_fn() as cur:
            for job in new_jobs:
                try:
                    cur.execute(DB_UPSERT_SQL, _job_to_db_row(job))
                    written += 1
                except Exception as e:
                    print(f"DB write error for {job.get('job_title')}: {e}", file=sys.stderr)
    except Exception as e:
        print(f"DB batch error: {e}", file=sys.stderr)
    return written


def process(input_file: str, source: str, date_str: str, use_db: bool = True):
    with open(input_file, encoding="utf-8") as f:
        raw_jobs = json.load(f)

    if not isinstance(raw_jobs, list):
        raw_jobs = [raw_jobs]

    normalize = normalize_linkedin if source.lower() == "linkedin" else normalize_indeed
    normalized = [normalize(j) for j in raw_jobs]

    # Remove jobs with no apply_link
    normalized = [j for j in normalized if j.get("apply_link")]

    # Load existing dedup keys from CSV
    existing_keys = load_master_keys()
    seen_keys = set()
    new_jobs = []
    total = len(normalized)
    duplicate_count = 0

    for job in normalized:
        key = make_key(job)
        if key in existing_keys or key in seen_keys:
            duplicate_count += 1
            continue
        seen_keys.add(key)
        new_jobs.append(job)

    duplicate_rate = duplicate_count / total if total > 0 else 0

    result = {
        "source": source,
        "total_scraped": total,
        "new_jobs": len(new_jobs),
        "duplicates": duplicate_count,
        "duplicate_rate": round(duplicate_rate, 3),
        "stop_processing": duplicate_rate >= 0.8,
        "saved_file": None,
        "db_written": 0,
        "sample": [],
    }

    if new_jobs:
        # 1. Write to CSV (always)
        saved_path = save_daily_csv(new_jobs, source, date_str)
        append_to_master(new_jobs)
        result["saved_file"] = saved_path

        # 2. Write to PostgreSQL (when configured)
        if use_db:
            db_cursor_fn = _try_load_db()
            if db_cursor_fn:
                result["db_written"] = write_to_db(new_jobs, db_cursor_fn)

        result["sample"] = [
            {"job_title": j["job_title"], "company_name": j["company_name"]}
            for j in new_jobs[:5]
        ]

    print(json.dumps(result))
    return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--input",  required=True, help="Path to raw JSON file from Apify")
    parser.add_argument("--source", required=True, choices=["linkedin", "indeed"])
    parser.add_argument("--date",   default=datetime.now().strftime("%Y-%m-%d"))
    parser.add_argument("--no-db",  action="store_true", help="Skip PostgreSQL write (CSV only)")
    args = parser.parse_args()
    process(args.input, args.source, args.date, use_db=not args.no_db)
