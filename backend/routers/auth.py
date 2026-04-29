"""
Authentication routes.

Handles user registration, login, and identity. No existing session is
required for /register or /login. All other application routes require
the JWT returned by /login to be sent in the Authorization header.
"""

from datetime import date
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from database import get_db
from auth import hash_password, verify_password, create_access_token, get_current_user_id

router = APIRouter(prefix="/auth", tags=["auth"])


class RegisterRequest(BaseModel):
    username: str
    password: str


class LoginRequest(BaseModel):
    username: str
    password: str


class TokenResponse(BaseModel):
    """Response shape for a successful login."""
    access_token: str
    token_type: str = "bearer"


@router.post("/register", status_code=status.HTTP_201_CREATED)
def register(req: RegisterRequest, db=Depends(get_db)):
    """Create a new user account.

    Hashes the password with bcrypt before storage. Returns HTTP 400 if the
    requested username is already in use.
    """
    with db.cursor() as cur:
        cur.execute('SELECT id FROM "user" WHERE username = %s', (req.username,))
        if cur.fetchone():
            raise HTTPException(status_code=400, detail="Username already taken")
        cur.execute(
            'INSERT INTO "user" (username, pass_hash, created_at) VALUES (%s, %s, %s)',
            (req.username, hash_password(req.password), date.today()),
        )
    db.commit()
    return {"message": "User created"}


@router.post("/login", response_model=TokenResponse)
def login(req: LoginRequest, db=Depends(get_db)):
    """Authenticate a user and return a signed JWT access token.

    Looks up the user by username, verifies the submitted password against
    the stored bcrypt hash, and returns a token on success. Returns HTTP 401
    for any combination of invalid username or password — the same error is
    returned in both cases to avoid revealing which field was incorrect.
    """
    with db.cursor() as cur:
        cur.execute('SELECT id, pass_hash FROM "user" WHERE username = %s', (req.username,))
        row = cur.fetchone()
    if not row or not verify_password(req.password, row[1]):
        raise HTTPException(status_code=401, detail="Invalid username or password")
    return TokenResponse(access_token=create_access_token(row[0]))


@router.get("/me")
def me(user_id: int = Depends(get_current_user_id), db=Depends(get_db)):
    """Return the profile of the currently authenticated user.

    The user_id is extracted from the validated JWT by get_current_user_id.
    Returns HTTP 404 if the user no longer exists in the database.
    """
    with db.cursor() as cur:
        cur.execute('SELECT id, username, created_at FROM "user" WHERE id = %s', (user_id,))
        row = cur.fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="User not found")
    return {"id": row[0], "username": row[1], "created_at": row[2]}
