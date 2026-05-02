#!/usr/bin/env python3
"""Seed the TagTune database with example rock song data.

Usage (from project root):
    python db/seed/seed.py

Requirements: bcrypt and psycopg2-binary
    pip install bcrypt psycopg2-binary

The script:
  1. Hashes the password "password" with bcrypt
  2. Inserts the default user via psycopg2
  3. Runs seed.sql inside the running Docker container
"""

import os
import subprocess
import sys
from urllib.parse import urlparse

try:
    import bcrypt
    import psycopg2
except ImportError:
    print("Missing dependencies. Run: pip install bcrypt psycopg2-binary")
    sys.exit(1)

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
ENV_PATH = os.path.join(SCRIPT_DIR, "..", "..", "backend", ".env")
SEED_SQL = os.path.join(SCRIPT_DIR, "..", "init", "seed.sql")
# container_name is set in docker-compose.yml, not .env, so it stays here
CONTAINER = "tagtune-db"


def load_env() -> tuple[str, str, str]:
    """Parse DATABASE_URL from backend/.env.

    Returns (host_url, db_user, db_name).
    host_url replaces the Docker service hostname with localhost.
    """
    with open(ENV_PATH) as f:
        for line in f:
            if line.startswith("DATABASE_URL="):
                url = line.strip().split("=", 1)[1]
                parsed = urlparse(url)
                db_user = parsed.username
                db_name = parsed.path.lstrip("/")
                host_url = url.replace("@db:", "@localhost:")
                return host_url, db_user, db_name
    raise RuntimeError(f"DATABASE_URL not found in {ENV_PATH}")


def insert_user(db_url: str, pass_hash: str) -> None:
    conn = psycopg2.connect(db_url)
    try:
        with conn.cursor() as cur:
            cur.execute(
                'INSERT INTO "user" (id, username, pass_hash, created_at) '
                "VALUES (1, %s, %s, %s) ON CONFLICT DO NOTHING",
                ("default", pass_hash, "2024-01-01"),
            )
            # Keep the sequence in sync with the explicit ID we just inserted
            cur.execute(
                "SELECT setval(pg_get_serial_sequence('\"user\"', 'id'), "
                "(SELECT MAX(id) FROM \"user\"))"
            )
        conn.commit()
        print("  User 'default' inserted (or already exists).")
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def run_seed_sql(db_user: str, db_name: str) -> None:
    with open(SEED_SQL) as f:
        sql = f.read()

    result = subprocess.run(
        ["docker", "exec", "-i", CONTAINER, "psql", "-U", db_user, "-d", db_name],
        input=sql,
        text=True,
        capture_output=True,
    )
    if result.stdout:
        print(result.stdout.strip())
    if result.returncode != 0:
        print("psql error:\n", result.stderr)
        sys.exit(1)
    print("  seed.sql applied.")


def main() -> None:
    print("Generating bcrypt hash...")
    pass_hash = bcrypt.hashpw(b"password", bcrypt.gensalt()).decode()

    print("Inserting user into database...")
    db_url, db_user, db_name = load_env()
    insert_user(db_url, pass_hash)

    print("Applying seed.sql via Docker...")
    run_seed_sql(db_user, db_name)

    print("\nDone!  username=default  password=password")


if __name__ == "__main__":
    main()
