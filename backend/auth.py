"""
Authentication utilities.

Provides password hashing with bcrypt, JWT creation and verification with
HS256, and `get_current_user_id` — a FastAPI dependency that protects routes
by validating the Bearer token in the Authorization header.
"""

import os
from datetime import datetime, timedelta, timezone
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from passlib.context import CryptContext

SECRET_KEY = os.environ["SECRET_KEY"]
ALGORITHM = "HS256"
TOKEN_EXPIRE_MINUTES = 60 * 24  # 24 hours

# Hashing context — bcrypt is deliberately slow to resist brute-force attacks.
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Reads the Bearer token from the Authorization header.
# `tokenUrl` is metadata used by the /docs Swagger UI to show the login form.
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")


def hash_password(plain: str) -> str:
    """Hash a plaintext password with bcrypt.

    The result includes a random salt and is safe to store in the database.
    The plaintext is never stored.
    """
    return pwd_context.hash(plain)


def verify_password(plain: str, hashed: str) -> bool:
    """Return True if the plaintext password matches the stored bcrypt hash.

    Passlib extracts the salt from the hash, re-hashes the plaintext, and
    compares in constant time to prevent timing-based attacks.
    """
    return pwd_context.verify(plain, hashed)


def create_access_token(user_id: int) -> str:
    """Create a signed JWT containing the user's ID and an expiry timestamp.

    The token payload uses standard JWT claims:
      - `sub` (subject): the user's ID as a string
      - `exp` (expiry): UTC timestamp after which the token is invalid

    The token is signed with SECRET_KEY using HS256. Tampering with the
    payload invalidates the signature and causes verification to fail.
    """
    expire = datetime.now(timezone.utc) + timedelta(minutes=TOKEN_EXPIRE_MINUTES)
    return jwt.encode({"sub": str(user_id), "exp": expire}, SECRET_KEY, algorithm=ALGORITHM)


def get_current_user_id(token: str = Depends(oauth2_scheme)) -> int:
    """FastAPI dependency that authenticates the request via JWT.

    Extracts the Bearer token from the Authorization header, verifies the
    signature and expiry, and returns the authenticated user's ID.

    Raises HTTP 401 if the header is absent, the token is malformed,
    the signature is invalid, or the token has expired. The route function
    is not entered in any of these cases.
    """
    exc = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid or expired token",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("sub")
        if user_id is None:
            raise exc
        return int(user_id)
    except JWTError:
        raise exc
