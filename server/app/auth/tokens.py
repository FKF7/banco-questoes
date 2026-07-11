import os
from datetime import datetime, timedelta, timezone
from uuid import UUID

from jose import jwt

JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "dev-secret-key-change-later")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24

def create_access_token(user_id: UUID) -> str:
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)

    payload = {
        "sub": str(user_id),
        "exp": expire,
    }

    return jwt.encode(payload, JWT_SECRET_KEY, algorithm=ALGORITHM)