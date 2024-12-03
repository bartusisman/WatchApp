from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.models.review import Review
from app.models.watch import Watch
from app.models.user import AppUser
from app.schemas.review import ReviewBase, ReviewCreate, ReviewResponse 
from app.core.database import get_db
from app.auth.jwt_auth import get_current_user  # Adjust path to match your project structure


router = APIRouter(prefix="/reviews", tags=["reviews"])

# 1. Get all reviews for a specific watch_id
@router.get("/watch/{watch_id}", response_model=List[ReviewResponse])
def get_all_reviews_by_id(watch_id: int, db: Session = Depends(get_db)):
    try:
        reviews = (
            db.query(Review)
            .filter(
                Review.watch_id == watch_id,
                Review.status.in_(["confirmed", "pending"])
            )
            .all()
        )
        if not reviews:
            return []

        # Process reviews: replace comment with blank string for pending reviews
        processed_reviews = [
            {
                **review.__dict__,
                "comment": "" if review.status == "pending" else review.comment
            }
            for review in reviews
        ]

        return processed_reviews
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


# 2. Delete a review by review_id
@router.delete("/{review_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_review(review_id: int, db: Session = Depends(get_db)):
    try:
        review = db.query(Review).filter(Review.review_id == review_id).first()
        if not review:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Review not found.")
        db.delete(review)
        db.commit()
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))

# 3. Post a review by watch_id
@router.post("/", response_model=ReviewBase, status_code=status.HTTP_201_CREATED)
def post_review_by_id(review: ReviewCreate, db: Session = Depends(get_db), current_user: AppUser = Depends(get_current_user)):
    try:
        # Ensure the watch exists
        watch = db.query(Watch).filter(Watch.watch_id == review.watch_id).first()
        if not watch:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Watch not found.")

        # Create the review
        new_review = Review(
            rating=review.rating,
            comment=review.comment,
            reviewer_id=current_user.user_id,
            watch_id=review.watch_id,
        )
        db.add(new_review)
        db.commit()
        db.refresh(new_review)
        return new_review
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))
