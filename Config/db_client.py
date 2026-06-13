"""
db_client.py — Shared PostgreSQL connection helper
Used by: sync_master_to_db.py, process_jobs.py, scheduled tasks
"""

import os
import psycopg2
import psycopg2.extras
from contextlib import contextmanager
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), '.env'))


def get_connection():
    """Return a new psycopg2 connection from env vars."""
    host = os.getenv('DB_HOST', 'localhost')
    # Cloud SQL Unix socket support
    if host.startswith('/'):
        conn = psycopg2.connect(
            dbname=os.getenv('DB_NAME', 'job_tracker'),
            user=os.getenv('DB_USER', 'tracker_user'),
            password=os.getenv('DB_PASSWORD', ''),
            host=host,
        )
    else:
        conn = psycopg2.connect(
            host=host,
            port=int(os.getenv('DB_PORT', 5432)),
            dbname=os.getenv('DB_NAME', 'job_tracker'),
            user=os.getenv('DB_USER', 'tracker_user'),
            password=os.getenv('DB_PASSWORD', ''),
            sslmode=os.getenv('DB_SSLMODE', 'prefer'),
        )
    conn.autocommit = False
    return conn


@contextmanager
def db_cursor(dict_cursor: bool = False):
    """Context manager: yields a cursor and commits/rolls back automatically."""
    conn = get_connection()
    try:
        factory = psycopg2.extras.RealDictCursor if dict_cursor else psycopg2.extras.DictCursor
        with conn.cursor(cursor_factory=factory) as cur:
            yield cur
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def test_connection() -> bool:
    """Quick connectivity check — returns True if DB is reachable."""
    try:
        with db_cursor() as cur:
            cur.execute("SELECT 1")
        return True
    except Exception as e:
        print(f"DB connection failed: {e}")
        return False


if __name__ == '__main__':
    ok = test_connection()
    print("Connected ✓" if ok else "Connection failed ✗")
