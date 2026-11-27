
from sqlalchemy.orm import Session

from app.models.admin import Admin
from app.core.security import verify_password, create_access_token


def authenticate_admin(
    db: Session,
    email: str,
    password: str
):
    # Find administrator by email
    admin = (
        db.query(Admin)
        .filter(Admin.email == email.lower())
        .first()
    )

    # Reject missing accounts and incorrect passwords
    if not admin:
        return None

    if not verify_password(password, admin.hashed_password):
        return None

    # Reject disabled accounts
    if not admin.is_active:
        return None

    # Generate JWT access token
    access_token = create_access_token(str(admin.id))

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "expires_in": 30 * 60,
        "admin_name": admin.full_name,
        "admin_email": admin.email,
        "role": admin.role
    }
