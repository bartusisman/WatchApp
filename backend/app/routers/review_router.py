import logging
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.models.review import Review
from app.schemas.review import ReviewCreate, ReviewResponse
from app.core.database import get_db
from app.auth.jwt_auth import get_current_user
from app.models.user import AppUser
from app.models.transaction import Transaction

router = APIRouter(prefix="/reviews", tags=["reviews"])
logger = logging.getLogger("review_router")

@router.post("/", response_model=ReviewResponse, status_code=status.HTTP_201_CREATED)  # Create a review for the watch you bought
def create_review(review: ReviewCreate, db: Session = Depends(get_db), current_user: AppUser = Depends(get_current_user)):
    try:
        transaction = db.query(Transaction).filter(
            Transaction.watch_id == review.watch_id, 
            Transaction.buyer_id == current_user.user_id
        ).first()
        if not transaction:
            logger.warning("Review creation failed: User %s did not purchase watch ID %s", current_user.username, review.watch_id)
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="You did not purchase this watch")

        db_review = Review(
            rating=review.rating,
            comment=review.comment,
            reviewer_id=current_user.user_id,
            watch_id=review.watch_id
        )
        db.add(db_review)
        db.commit()
        db.refresh(db_review)
        logger.info("Review created for watch ID %s by user %s", review.watch_id, current_user.username)
        return db_review
    except Exception as e:
        logger.error("Error creating review: %s", str(e))
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Internal server error")

@router.get("/watch/{watch_id}", response_model=list[ReviewResponse], status_code=status.HTTP_200_OK)  # Get reviews for the watch
def get_reviews_for_watch(watch_id: int, db: Session = Depends(get_db)):
    try:
        reviews = db.query(Review).filter(Review.watch_id == watch_id).all()
        if not reviews:
            logger.warning("No reviews found for watch ID %s", watch_id)
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No reviews found for this watch")
        
        logger.info("Fetched %d reviews for watch ID %s", len(reviews), watch_id)
        return reviews
    except Exception as e:
        logger.error("Error fetching reviews for watch ID %s: %s", watch_id, str(e))
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Internal server error")
