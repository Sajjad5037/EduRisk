
import getpass

from sqlalchemy.exc import IntegrityError

from app.database import SessionLocal
from app.models.admin import Admin
from pwdlib import PasswordHash


password_hash = PasswordHash.recommended()


def create_admin():
    print("\n=== EduRisk AI - Create Administrator ===\n")

    full_name = input("Enter administrator's full name: ").strip()
    email = input("Enter administrator's email: ").strip().lower()

    if not full_name or not email:
        print("Name and email are required.")
        return

    password = getpass.getpass("Enter administrator password: ")
    confirm_password = getpass.getpass("Confirm password: ")

    if len(password) < 3:
        print("Password must contain at least 12 characters.")
        return

    if password != confirm_password:
        print("Passwords do not match.")
        return

    db = SessionLocal()

    try:
        existing_admin = (
            db.query(Admin)
            .filter(Admin.email == email)
            .first()
        )

        if existing_admin:
            print("An administrator with this email already exists.")
            return

        new_admin = Admin(
            full_name=full_name,
            email=email,
            hashed_password=password_hash.hash(password),
            role="admin",
            is_active=True
        )

        db.add(new_admin)
        db.commit()

        print("\nAdministrator created successfully!")
        print(f"Name: {full_name}")
        print(f"Email: {email}")
        print(f"Role: admin")

    except IntegrityError:
        db.rollback()
        print("An account with this email already exists.")

    except Exception as error:
        db.rollback()
        print(f"Error creating administrator: {error}")

    finally:
        db.close()


if __name__ == "__main__":
    create_admin()
