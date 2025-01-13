import logging
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.schemas.user import UserCreate, UserLogin, UserResponse
from app.models.user import AppUser
from app.core.database import get_db
from app.auth.jwt_auth import create_access_token, hash_password, verify_password

router = APIRouter(prefix="/users", tags=["users"])
logger = logging.getLogger("user_router")

@router.post("/signup", response_model=UserResponse, status_code=status.HTTP_201_CREATED)  # Signup
def create_user(user: UserCreate, db: Session = Depends(get_db)):
    # Check for existing username
    if db.query(AppUser).filter(AppUser.username == user.username).first():
        logger.warning("Registration failed: Username %s already registered", user.username)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already registered"
        )
    
    # Check for existing email
    if db.query(AppUser).filter(AppUser.email == user.email).first():
        logger.warning("Registration failed: Email %s already registered", user.email)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )

    try:
        hashed_password = hash_password(user.password)
        db_user = AppUser(
            username=user.username,
            email=user.email,
            password=hashed_password,
            home_address=user.home_address,
            tax_id = user.tax_id,
            role_id=1
        )
        db.add(db_user)
        db.commit()
        db.refresh(db_user)
        logger.info("User %s successfully registered", user.username)
        return UserResponse.from_orm(db_user)
    except Exception as e:
        db.rollback()
        logger.error("Error creating user %s: %s", user.username, str(e))
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )
    
@router.get("/{user_id}", response_model=UserResponse)  # Get user by ID
def get_user(user_id: int, db: Session = Depends(get_db)):
    try:
        # Query the user by ID
        db_user = db.query(AppUser).filter(AppUser.user_id == user_id).first()

        if not db_user:
            logger.warning("User retrieval failed: User ID %s not found", user_id)
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )

        logger.info("User ID %s successfully retrieved", user_id)
        return UserResponse.from_orm(db_user)

    except Exception as e:
        logger.error("Error retrieving user ID %s: %s", user_id, str(e))
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )

@router.post("/login")  # Login
def login(user: UserLogin, db: Session = Depends(get_db)):
    try:
        # Attempt to find the user by username or email
        db_user = db.query(AppUser).filter(
            (AppUser.username == user.username) | (AppUser.email == user.username)
        ).first()

        # If the user is not found or the password is incorrect
        if not db_user or not verify_password(user.password, db_user.password):
            logger.warning("Login failed: Invalid credentials for %s", user.username)
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")

        # Generate an access token if credentials are correct
        token = create_access_token(data={"sub": db_user.username})
        logger.info("User %s successfully logged in", db_user.username)
        return {
            "access_token": token,
            "token_type": "bearer",
            "user": {
                "user_id": db_user.user_id,
                "username": db_user.username,
                "email": db_user.email
            }
        }

    except HTTPException as e:
        raise e
    except Exception as e:
        logger.error("Unexpected error during login for user %s: %s", user.username, str(e))
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Internal server error")
