#!/bin/bash
# ─────────────────────────────────────────────────────────────────────────────
# sync_now.sh — Sinkronisasi master_jobs.csv → PostgreSQL job_tracker DB
# Jalankan dari root folder project: bash sync_now.sh
# ─────────────────────────────────────────────────────────────────────────────
set -e

ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT"

echo ""
echo "═══════════════════════════════════════════════════"
echo "  Recruitment Agent — DB Sync"
echo "  $(date '+%Y-%m-%d %H:%M:%S')"
echo "═══════════════════════════════════════════════════"

# 1. Pastikan dependencies terinstall
echo ""
echo "① Cek Python dependencies..."
pip install psycopg2-binary python-dotenv --break-system-packages -q 2>/dev/null \
  || pip install psycopg2-binary python-dotenv -q 2>/dev/null \
  || { echo "   ⚠ pip install gagal — lanjut coba tanpa install"; }

# 2. Test koneksi DB
echo ""
echo "② Test koneksi PostgreSQL..."
python3 -c "
import sys
sys.path.insert(0, 'Config')
from db_client import test_connection
if not test_connection():
    print('   ✗ DB tidak bisa dikoneksi. Cek Config/.env (DB_HOST, DB_PORT, DB_USER, DB_PASSWORD)')
    sys.exit(1)
print('   ✓ Terhubung ke database')
"

# 3. Buat schema jika belum ada
echo ""
echo "③ Apply schema (jika tabel belum ada)..."
python3 -c "
import sys, os
sys.path.insert(0, 'Config')
from dotenv import load_dotenv
load_dotenv('Config/.env')
import psycopg2

conn = psycopg2.connect(
    host=os.getenv('DB_HOST','localhost'),
    port=int(os.getenv('DB_PORT', 5432)),
    dbname=os.getenv('DB_NAME','job_tracker'),
    user=os.getenv('DB_USER','tracker_user'),
    password=os.getenv('DB_PASSWORD',''),
    sslmode=os.getenv('DB_SSLMODE','prefer'),
)
conn.autocommit = True
cur = conn.cursor()
cur.execute(\"SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='public' AND table_name='jobs'\")
exists = cur.fetchone()[0]
if exists:
    print('   ✓ Schema sudah ada (tabel jobs ditemukan)')
else:
    print('   → Membuat schema baru...')
    with open('Config/schema.sql') as f:
        sql = f.read()
    cur.execute(sql)
    print('   ✓ Schema berhasil dibuat')
conn.close()
"

# 4. Sync master_jobs.csv → DB
echo ""
echo "④ Sync master_jobs.csv → tabel jobs..."
python3 Config/sync_master_to_db.py

# 5. Sync semua raw CSVs
echo ""
echo "⑤ Sync raw CSVs (Job_Postings/raw/)..."
python3 Config/sync_master_to_db.py --all

# 6. Sync CV analysis → candidates + ats_match_scores
echo ""
echo "⑥ Sync CV analysis → tabel candidates + ats_match_scores..."
ANALYSIS_FILE=$(ls -t Candidates/Profiles/*_analysis_*.json 2>/dev/null | head -1)
if [ -n "$ANALYSIS_FILE" ]; then
    python3 Candidates/cv_analyzer.py --save "$ANALYSIS_FILE"
else
    echo "   ⚠ Tidak ada file analysis ditemukan di Candidates/Profiles/ — skip"
fi

# 7. Verifikasi row counts
echo ""
echo "⑦ Verifikasi isi database..."
python3 -c "
import sys, os
sys.path.insert(0, 'Config')
from db_client import db_cursor

with db_cursor(dict_cursor=True) as cur:
    cur.execute('SELECT COUNT(*) AS n FROM jobs')
    jobs = cur.fetchone()['n']
    cur.execute('SELECT COUNT(*) AS n FROM candidates')
    cands = cur.fetchone()['n']
    cur.execute('SELECT COUNT(*) AS n FROM ats_match_scores')
    ats = cur.fetchone()['n']
    cur.execute('SELECT COUNT(*) AS n FROM applications')
    apps = cur.fetchone()['n']

print(f'')
print(f'   ┌─────────────────────────────┐')
print(f'   │  jobs              : {jobs:>5}  │')
print(f'   │  candidates        : {cands:>5}  │')
print(f'   │  ats_match_scores  : {ats:>5}  │')
print(f'   │  applications      : {apps:>5}  │')
print(f'   └─────────────────────────────┘')
"

echo ""
echo "═══════════════════════════════════════════════════"
echo "  ✅ Sync selesai!"
echo "═══════════════════════════════════════════════════"
echo ""
