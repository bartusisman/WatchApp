from fastapi import FastAPI, Depends, HTTPException, status
from app.auth.jwt_auth import create_access_token, verify_password, hash_password
from app.auth.google_auth import get_google_oauth_url, get_google_user_info
from app.core.database import get_db
from app.models.user import AppUser
from sqlalchemy.orm import Session

app = FastAPI()

@app.post("/register")
def register_user(username: str, email: str, password: str, db: Session = Depends(get_db)):
    hashed_password = hash_password(password)
    user = AppUser(username=username, email=email, password=hashed_password)
    db.add(user)
    db.commit()
    db.refresh(user)
    return {"username": user.username, "email": user.email}

@app.post("/login")
def login(username: str, password: str, db: Session = Depends(get_db)):
    user = db.query(AppUser).filter(AppUser.username == username).first()
    if not user or not verify_password(password, user.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password",
        )
    print("Success")
    token = create_access_token(data={"sub": user.username})
    return {"access_token": token, "token_type": "bearer"}

@app.get("/auth/google")
def google_login():
    return {"auth_url": get_google_oauth_url()}

@app.get("/auth/google/callback")
def google_callback(code: str, db: Session = Depends(get_db)):
    user_info = get_google_user_info(code)
    email = user_info["email"]

    user = db.query(AppUser).filter(AppUser.email == email).first()
    if not user:
        user = AppUser(username=user_info["name"], email=email, password="")  # Google users may not have passwords
        db.add(user)
        db.commit()
        db.refresh(user)

    token = create_access_token(data={"sub": user.username})
    return {"access_token": token, "token_type": "bearer"}
