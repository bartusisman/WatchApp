from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models import Wishlist, Watch, AppUser
from app.schemas import WishlistCreate, WishlistResponse
from typing import List
from app.auth.jwt_auth import get_current_user

router = APIRouter(
    prefix="/wishlist",
    tags=["Wishlist"],
)

@router.post("/", response_model=WishlistResponse)
def add_to_wishlist(wishlist: WishlistCreate, db: Session = Depends(get_db), current_user: AppUser = Depends(get_current_user)):
    """
    Add a product (watch) to the current user's wishlist.
    """
    # Check if the watch exists
    watch = db.query(Watch).filter(Watch.watch_id == wishlist.watch_id).first()
    if not watch:
        raise HTTPException(status_code=404, detail="Watch not found")

    # Check if the watch is already in the user's wishlist
    existing_entry = db.query(Wishlist).filter(
        Wishlist.user_id == current_user.user_id,
        Wishlist.watch_id == wishlist.watch_id
    ).first()
    if existing_entry:
        raise HTTPException(status_code=400, detail="Watch already in wishlist")

    # Add to wishlist
    wishlist_entry = Wishlist(user_id=current_user.user_id, watch_id=wishlist.watch_id)
    db.add(wishlist_entry)
    db.commit()
    db.refresh(wishlist_entry)
    return wishlist_entry


@router.get("/", response_model=List[WishlistResponse])
def get_user_wishlist(db: Session = Depends(get_db), current_user: AppUser = Depends(get_current_user)):
    """
    Get all items in the current user's wishlist.
    """
    wishlist = db.query(Wishlist).filter(Wishlist.user_id == current_user.user_id).all()
    if not wishlist:
        raise HTTPException(status_code=404, detail="No wishlist items found")
    return wishlist


@router.delete("/", response_model=WishlistResponse)
def remove_from_wishlist(wishlist: WishlistCreate, db: Session = Depends(get_db), current_user: AppUser = Depends(get_current_user)):
    """
    Remove a product (watch) from the current user's wishlist.
    """
    wishlist_entry = db.query(Wishlist).filter(
        Wishlist.user_id == current_user.user_id,
        Wishlist.watch_id == wishlist.watch_id
    ).first()

    if not wishlist_entry:
        raise HTTPException(status_code=404, detail="Wishlist entry not found")

    db.delete(wishlist_entry)
    db.commit()
    return wishlist_entry
