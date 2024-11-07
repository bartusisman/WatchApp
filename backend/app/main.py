from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from app.auth.jwt_auth import create_access_token, verify_password, hash_password
from app.auth.google_auth import get_google_oauth_url, get_google_user_info
from app.core.database import init_db, get_db
from app.models.user import AppUser

# Initialize database
init_db()

app = FastAPI()

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Your React app's URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    username: str
    password: str

@app.post("/register", status_code=status.HTTP_201_CREATED)
def register_user(user: UserCreate, db: Session = Depends(get_db)):
    try:
        # Check if username or email already exists
        if db.query(AppUser).filter(AppUser.username == user.username).first():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Username already registered"
            )
            
        if db.query(AppUser).filter(AppUser.email == user.email).first():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered"
            )

        hashed_password = hash_password(user.password)
        db_user = AppUser(
            username=user.username,
            email=user.email,
            password=hashed_password
        )
        db.add(db_user)
        db.commit()
        db.refresh(db_user)
        
        # Create access token for immediate login
        token = create_access_token(data={"sub": user.username})
        return {
            "access_token": token,
            "token_type": "bearer",
            "user": {
                "username": db_user.username,
                "email": db_user.email
            }
        }
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Registration failed"
        )

@app.post("/login")
def login(user: UserLogin, db: Session = Depends(get_db)):
    # Try to find user by username first, then by email
    db_user = (
        db.query(AppUser)
        .filter(
            (AppUser.username == user.username) | (AppUser.email == user.username)
        )
        .first()
    )
    
    if not db_user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found"
        )
    
    if not verify_password(user.password, db_user.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect password"
        )
    
    token = create_access_token(data={"sub": db_user.username})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "username": db_user.username,
            "email": db_user.email
        }
    }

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
