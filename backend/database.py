"""
PostgreSQL connection pool and FastAPI dependency.

Maintains a pool of reusable database connections so each HTTP request does
not pay the overhead of opening a new connection (~50 ms). Routes access the
database by declaring `db=Depends(get_db)` in their parameters.
"""

import os
import psycopg2
from psycopg2 import pool

_pool = None


def get_pool():
    """Return the connection pool, creating it on the first call.

    Lazy initialization ensures the pool is not created at import time,
    which would fail if the database container is not yet ready.
    """
    global _pool
    if _pool is None:
        _pool = psycopg2.pool.SimpleConnectionPool(1, 10, os.environ["DATABASE_URL"])
    return _pool


def get_db():
    """FastAPI dependency that provides a database connection for one request.

    Borrows a connection from the pool, yields it to the route function, then
    returns it to the pool when the request completes. If the route raises an
    exception, any uncommitted writes are rolled back before the connection
    is returned.

    Usage in a route:
        def my_route(db=Depends(get_db)):
            with db.cursor() as cur:
                cur.execute(...)
            db.commit()
    """
    conn = get_pool().getconn()
    try:
        yield conn
    except Exception:
        conn.rollback()
        raise
    finally:
        get_pool().putconn(conn)
