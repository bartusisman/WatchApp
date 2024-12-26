import logging
from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.orm import Session

from app.models.user import AppUser
from app.models.watch import Watch
from app.models.wishlist import Wishlist
from app.core.database import get_db
from app.auth.jwt_auth import get_current_user
from app.utils.emails import send_discount_email
from app.schemas.sales_manager import DiscountRequest

logger = logging.getLogger("sales_manager_router")

router = APIRouter(prefix="/sales-manager", tags=["Sales Manager"])


@router.post("/apply-discount")
def apply_discount(
    discount_data: DiscountRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: AppUser = Depends(get_current_user),
):
    """
    Applies the given discount_rate to the specified watch_ids,
    then sends an email notification to users who have these watches in their wishlist.

    Only users with role_id = 3 (Sales Manager) can perform this action.
    """
    # 1. Check user role
    if current_user.role_id != 3:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only sales managers can apply discounts."
        )

    discount_rate = discount_data.discount_rate
    watch_ids = discount_data.watch_ids

    # 2. Validate watch IDs
    if not watch_ids:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No watch_ids provided."
        )

    # 3. Fetch the watches
    watches = db.query(Watch).filter(Watch.watch_id.in_(watch_ids)).all()
    if not watches:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No watches found for the given watch_ids."
        )

    # 4. Apply the discount
    updated_watch_ids = []
    for watch in watches:
        if watch.price is None:
            continue
        watch.price = watch.price * (1 - discount_rate)
        watch.discount_rate=discount_rate
        updated_watch_ids.append(watch.watch_id)
    db.commit()

    logger.info(f"Discount of {discount_rate * 100:.1f}% applied to watch_ids: {updated_watch_ids}")

    # 5. Notify users
    wishlist_entries = db.query(Wishlist).filter(Wishlist.watch_id.in_(updated_watch_ids)).all()
    unique_user_ids = set(item.user_id for item in wishlist_entries)

    if unique_user_ids:
        users_to_notify = db.query(AppUser).filter(AppUser.user_id.in_(unique_user_ids)).all()
        for user in users_to_notify:
            background_tasks.add_task(send_discount_email, user.email, updated_watch_ids, discount_rate, db)

    return {
        "message": "Discount applied successfully. Email notifications have been scheduled.",
        "discount_rate": discount_rate,
        "discounted_watch_ids": updated_watch_ids
    }