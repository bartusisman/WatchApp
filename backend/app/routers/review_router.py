from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.models.review import Review
from app.models.watch import Watch
from app.models.user import AppUser
from app.schemas.review import ReviewBase, ReviewCreate, ReviewResponse 
from app.core.database import get_db
from app.auth.jwt_auth import get_current_user
from app.models.order import Order, OrderItem

router = APIRouter(prefix="/reviews", tags=["reviews"])

@router.get("/watch/{watch_id}", response_model=List[ReviewResponse])
def get_all_reviews_by_id(watch_id: int, db: Session = Depends(get_db)):
    try:
        reviews = (
            db.query(Review, AppUser.username)
            .join(AppUser, Review.reviewer_id == AppUser.user_id)
            .filter(
                Review.watch_id == watch_id,
                Review.status.in_(["confirmed", "pending", "rejected"])
            )
            .all()
        )
        if not reviews:
            return []

        processed_reviews = [
            {
                **review.__dict__,
                "comment": "" if review.status in ["pending", "rejected"] else review.comment,
                "reviewer_username": username
            }
            for review, username in reviews
        ]

        return processed_reviews
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))

@router.put("/{review_id}/status", status_code=status.HTTP_200_OK)
def update_review_status(
    review_id: int, 
    status_update: str, 
    db: Session = Depends(get_db), 
    current_user: AppUser = Depends(get_current_user)
):
    try:
        # Check if the user has the correct role
        if current_user.role_id != 2:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have permission to update the review status."
            )

        # Validate the new status
        if status_update not in ["confirmed", "rejected"]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid status update. Status must be 'confirmed' or 'rejected'."
            )

        # Fetch the review
        review = db.query(Review).filter(Review.review_id == review_id).first()
        if not review:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Review not found."
            )

        # Update the review's status
        review.status = status_update
        db.commit()
        db.refresh(review)

        return {"message": f"Review status successfully updated to '{status_update}'."}

    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

@router.get("/watch/{watch_id}/check-purchase", status_code=status.HTTP_200_OK)
def check_user_purchase(watch_id: int, db: Session = Depends(get_db), current_user: AppUser = Depends(get_current_user)) -> bool:
    try:
        order_item = (
            db.query(OrderItem)
            .join(Order, OrderItem.order_id == Order.order_id)
            .filter(
                Order.user_id == current_user.user_id,
                OrderItem.watch_id == watch_id,
                Order.status == "delivered" 
            )
            .first()
        )
        
        return bool(order_item)
    
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))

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

@router.post("/", response_model=ReviewResponse, status_code=status.HTTP_201_CREATED)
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
            status="pending"  # Set initial status
        )
        db.add(new_review)
        db.commit()
        db.refresh(new_review)

        # Return review with username
        return {
            **new_review.__dict__,
            "reviewer_username": current_user.username
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))

@router.get("/pending", response_model=List[ReviewResponse], status_code=status.HTTP_200_OK)
def get_pending_reviews(
    db: Session = Depends(get_db), 
    current_user: AppUser = Depends(get_current_user)
):
    """
    Retrieve all pending reviews. Only accessible by users with role_id = 2.
    """
    try:
        # Check if the user has the correct role
        if current_user.role_id != 2:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have permission to view pending reviews."
            )

        # Query to get all pending reviews
        pending_reviews = (
            db.query(Review, AppUser.username)
            .join(AppUser, Review.reviewer_id == AppUser.user_id)
            .filter(Review.status == "pending")
            .all()
        )

        if not pending_reviews:
            return []

        # Process the reviews for response
        processed_reviews = [
            {
                **review.__dict__,
                "reviewer_username": username
            }
            for review, username in pending_reviews
        ]

        return processed_reviews

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )
