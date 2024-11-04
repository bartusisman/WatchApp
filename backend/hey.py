from app.core.database import SessionLocal
from app.models.user import AppUser
from app.auth.jwt_auth import hash_password

# Just for the initial hashing of passwords. I already ran it so don't run. - Orkun
def hash_existing_passwords():
    db = SessionLocal()
    try:
        users = db.query(AppUser).all()
        for user in users:
            if not user.password.startswith("$2b$"):  # bcrypt hash prefix check
                print(f"Hashing password for user: {user.username}")
                user.password = hash_password(user.password)  # Hash the plain-text password
                db.add(user)
        db.commit()
        print("Passwords updated successfully!")
    except Exception as e:
        print("An error occurred:", e)
        db.rollback()
    finally:
        db.close()

# Run the function
hash_existing_passwords()
