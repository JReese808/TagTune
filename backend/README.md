# TagTune Backend

A REST API built with FastAPI and PostgreSQL. This document describes the architecture, component responsibilities, and key technical concepts.

---

## Table of Contents

- [File Structure](#file-structure)
- [Dependencies](#dependencies)
- [Component Reference](#component-reference)
  - [main.py](#mainpy)
  - [database.py](#databasepy)
  - [auth.py](#authpy)
  - [routers/](#routers)
- [Request Lifecycle](#request-lifecycle)
- [SQL Patterns](#sql-patterns)
- [Environment Variables](#environment-variables)
- [API Documentation](#api-documentation)

---

## File Structure

```
backend/
├── main.py          # Application entry point — creates the app, registers middleware and routers
├── database.py      # PostgreSQL connection pool and get_db() dependency
├── auth.py          # Password hashing, JWT signing/verification, auth dependency
├── requirements.txt # Python package dependencies
├── Dockerfile       # Container build instructions
├── .env             # Runtime environment variables (loaded by docker-compose)
└── routers/
    ├── auth.py      # POST /auth/register   POST /auth/login   GET /auth/me
    ├── songs.py     # /songs   /songs/{id}/tags/{tag_name}
    ├── tags.py      # /tags   /tags/{name}
    └── playlists.py # /playlists   /playlists/{id}
```

---

## Dependencies

### `fastapi`
The web framework. Route functions are decorated with HTTP method annotations (`@router.get`, `@router.post`, etc.) and FastAPI handles request parsing, response serialization, input validation, and automatic OpenAPI documentation generation.

### `uvicorn`
An ASGI server that runs the FastAPI application and listens for HTTP connections. The `[standard]` extra includes `uvloop` (high-performance async event loop), `watchfiles` (file-change detection for `--reload`), and `websockets`.

### `psycopg2-binary`
The PostgreSQL adapter for Python. Translates Python calls into the PostgreSQL wire protocol. Parameters are passed as tuples using `%s` placeholders — psycopg2 handles escaping, which prevents SQL injection. The `binary` distribution is a self-contained wheel that does not require system `libpq` headers.

### `passlib[bcrypt]`
Password hashing library. The `bcrypt` algorithm is intentionally slow (configurable cost factor) to make brute-force attacks computationally expensive. Each hash embeds a random salt, so identical passwords produce distinct hashes. Only the hash is stored — the plaintext password is never persisted.

### `python-jose[cryptography]`
JSON Web Token (JWT) implementation. A JWT is a signed string with the structure `header.payload.signature`. The server signs a payload (containing the user's ID and an expiry timestamp) with a secret key using HS256 (HMAC-SHA256). On subsequent requests the server verifies the signature to authenticate the user without a database lookup.

---

## Component Reference

### `main.py`

The application entry point. Constructs the `FastAPI` instance, attaches middleware, and mounts all routers.

**CORS middleware**

Browsers enforce the Same-Origin Policy: a page at `localhost:5173` is blocked from making requests to `localhost:8000` unless the server explicitly permits it. `CORSMiddleware` adds the `Access-Control-Allow-Origin` and related headers to every response, enabling the frontend to communicate with the API.

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,   # required to forward the Authorization header
    allow_methods=["*"],
    allow_headers=["*"],
)
```

**Router registration**

Each `APIRouter` is created in its own module with a `prefix` that scopes all its routes. `include_router` mounts them onto the main app:

```python
app.include_router(songs.router)  # /songs, /songs/{id}, etc.
```

---

### `database.py`

Manages the PostgreSQL connection pool and provides a per-request connection via FastAPI's dependency injection system.

**Connection pool**

Opening a new database connection involves a TCP handshake, authentication, and session setup — approximately 50 ms of overhead. A connection pool maintains a set of pre-opened connections and lends them out for the duration of each request.

```python
psycopg2.pool.SimpleConnectionPool(1, 10, DATABASE_URL)
#                                   ^   ^
#                               min connections  max connections
```

The pool is initialized lazily on the first incoming request rather than at import time, avoiding startup failures if the database is not immediately reachable.

**`get_db()` dependency**

```python
def get_db():
    conn = get_pool().getconn()   # borrow a connection
    try:
        yield conn                # suspend here while the route runs
    except Exception:
        conn.rollback()           # discard partial writes on error
        raise
    finally:
        get_pool().putconn(conn)  # return the connection unconditionally
```

Using `yield` makes `get_db` a generator-based dependency. FastAPI runs the code before `yield` to set up the resource, injects the yielded value into the route, then resumes after `yield` for cleanup — regardless of whether the route succeeded or raised an exception. This pattern guarantees the connection is always returned to the pool.

Routes declare this dependency as:
```python
def my_route(db=Depends(get_db)):
```

---

### `auth.py`

Provides password hashing utilities, JWT token management, and the `get_current_user_id` FastAPI dependency used to protect routes.

**Password hashing**

```python
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
```

`hash_password` is called once at registration; the result is stored in `user.pass_hash`. `verify_password` is called at login — passlib extracts the salt embedded in the stored hash, re-hashes the submitted password, and compares the results in constant time to prevent timing attacks.

**JWT creation**

```python
def create_access_token(user_id: int) -> str:
    expire = datetime.now(timezone.utc) + timedelta(minutes=TOKEN_EXPIRE_MINUTES)
    return jwt.encode({"sub": str(user_id), "exp": expire}, SECRET_KEY, algorithm="HS256")
```

The payload contains two standard JWT claims: `sub` (subject — the user's ID) and `exp` (expiry — a UTC Unix timestamp). The token is signed with `SECRET_KEY` using HS256. If either the payload or signature is tampered with, verification will fail.

**`get_current_user_id` dependency**

```python
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

def get_current_user_id(token: str = Depends(oauth2_scheme)) -> int:
```

`OAuth2PasswordBearer` extracts the token from the `Authorization: Bearer <token>` header. `get_current_user_id` then decodes and validates the JWT, returning the user's ID as an integer. If the header is absent, the token is malformed, or the signature is invalid, FastAPI returns HTTP 401 before the route function is entered.

Any route that requires authentication simply declares:
```python
def my_route(user_id: int = Depends(get_current_user_id)):
```

---

### `routers/`

Each router module groups a related set of HTTP endpoints behind a common URL prefix.

**Structure of a router**

```python
router = APIRouter(prefix="/songs", tags=["songs"])
```

- `prefix` — prepended to every route path in the file.
- `tags` — groups routes visually in the `/docs` Swagger UI.

**Dependency injection**

Route parameters fall into three categories, resolved automatically by FastAPI:

| Parameter type | Example | Resolution |
|---|---|---|
| Path parameter | `song_id: int` | Extracted from the URL, cast to `int`. Returns 422 if not convertible. |
| Dependency | `user_id: int = Depends(get_current_user_id)` | FastAPI calls the dependency function and injects the result. |
| Request body | `req: AddSongRequest` | FastAPI deserializes the JSON body into a Pydantic model, validating all fields. Returns 422 with field-level detail on failure. |

**Pydantic request models**

```python
class AddSongRequest(BaseModel):
    title: str
    artist: str
    album: Optional[str] = None
    release_yr: Optional[int] = None
```

Pydantic models declare the expected shape of a request body. FastAPI uses them for automatic validation, serialization, and documentation. Fields with defaults are optional; all others are required.

**Endpoint summary**

| Method | Path | Handler | Description |
|---|---|---|---|
| POST | `/auth/register` | `register` | Create a new user account |
| POST | `/auth/login` | `login` | Authenticate and receive a JWT |
| GET | `/auth/me` | `me` | Return the current user's profile |
| GET | `/songs` | `list_songs` | List saved songs, with optional search and tag filters |
| GET | `/songs/{id}` | `get_song` | Return a single saved song with its tags |
| POST | `/songs` | `add_song` | Add a song to the user's library |
| DELETE | `/songs/{id}` | `remove_song` | Remove a song from the user's library |
| POST | `/songs/{id}/tags/{name}` | `tag_song` | Apply a tag to a saved song |
| DELETE | `/songs/{id}/tags/{name}` | `untag_song` | Remove a tag from a saved song |
| GET | `/tags` | `list_tags` | List all tags with per-user song counts |
| POST | `/tags` | `create_tag` | Create a new tag |
| DELETE | `/tags/{name}` | `delete_tag` | Delete a tag globally |
| GET | `/playlists` | `list_playlists` | List the user's playlists |
| POST | `/playlists` | `generate_playlist` | Generate a playlist from tag criteria |
| GET | `/playlists/{id}` | `get_playlist` | Return a playlist with its full song list |
| PATCH | `/playlists/{id}` | `update_playlist` | Add or remove songs from a playlist |
| DELETE | `/playlists/{id}` | `delete_playlist` | Delete a playlist |

---

## Request Lifecycle

The following trace shows the full path of a `POST /songs` request:

```
Client  →  POST /songs  {"title": "...", "artist": "..."}
               │
        [main.py]
               │  CORSMiddleware validates the Origin header
               │
        [routers/songs.py]
               │  FastAPI deserializes JSON body → AddSongRequest (validates fields)
               │
        [auth.py]
               │  Depends(get_current_user_id): reads Authorization header,
               │  decodes JWT, returns user_id = 7
               │
        [database.py]
               │  Depends(get_db): borrows a connection from the pool
               │
        add_song() executes:
               │  SELECT / INSERT artist
               │  SELECT / INSERT album
               │  SELECT / INSERT song
               │  INSERT saved_song ON CONFLICT DO NOTHING
               │  db.commit()
               │
        Returns {"id": 42}
               │  FastAPI serializes to JSON → HTTP 201 Created
               │
        [database.py]  cleanup: putconn() returns connection to pool
```

---

## SQL Patterns

**`ON CONFLICT DO NOTHING`**
Performs an insert and silently ignores the operation if it would violate a unique or primary key constraint. Used when adding a song to a library that may already contain it.

**`IS NOT DISTINCT FROM`**
Equality comparison that treats `NULL` as equal to `NULL`, unlike the standard `=` operator. Used when matching songs where `album_id` may be `NULL`.

**`array_agg(col) FILTER (WHERE col IS NOT NULL)`**
Aggregates non-null values from a column into a PostgreSQL array within a `GROUP BY` query. Used to collect all tags for a song in a single query rather than issuing a separate query per song.

**`= ANY(%s)`**
Tests membership against a PostgreSQL array. Equivalent to SQL `IN (...)` but accepts an array parameter from Python. Used for playlist generation to match songs against a list of tag names.

**`COALESCE(array_agg(...), ARRAY[]::text[])`**
Returns an empty array in place of `NULL` when the aggregation produces no rows.

---

## Environment Variables

| Variable | File | Description |
|---|---|---|
| `DATABASE_URL` | `database.py` | psycopg2 connection string: `postgresql://user:pass@host:port/db` |
| `SECRET_KEY` | `auth.py` | HMAC secret used to sign and verify JWTs. Must be kept private. |
| `SPOTIPY_CLIENT_ID` | *(future)* | Spotify OAuth application client ID |
| `SPOTIPY_CLIENT_SECRET` | *(future)* | Spotify OAuth application client secret |
| `SPOTIPY_REDIRECT_URI` | *(future)* | Spotify OAuth callback URL |

---

## API Documentation

When the backend is running, FastAPI serves interactive documentation at:

- **http://localhost:8000/docs** — Swagger UI with a "Try it out" button for every endpoint
- **http://localhost:8000/redoc** — ReDoc alternative rendering of the same schema

To authenticate in Swagger UI: call `POST /auth/register`, then `POST /auth/login`, copy the `access_token` from the response, click **Authorize** (top right), and paste the token. All subsequent requests will include the `Authorization: Bearer` header automatically.
