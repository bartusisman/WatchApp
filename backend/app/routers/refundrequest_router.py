from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from app.core.database import get_db
from app.models.refundrequest import RefundRequest
from app.models.order import Order
from app.models.watch import Watch
from app.models.user import AppUser
from app.schemas import RefundRequestCreate, RefundRequestResponse
from app.auth.jwt_auth import get_current_user
from typing import List

router = APIRouter(
    prefix="/refund",
    tags=["Refund"],
)

@router.post("/", response_model=RefundRequestResponse)
def create_refund_request(
    refund_request: RefundRequestCreate,
    db: Session = Depends(get_db),
    current_user: AppUser = Depends(get_current_user)
):
    """
    Create a refund request for a specific watch from an order.
    """
    # Check if the order exists and belongs to the current user
    order = db.query(Order).filter(
        Order.id == refund_request.order_id,
        Order.customer_id == current_user.user_id
    ).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    # Ensure the refund request is within 30 days of purchase
    if datetime.utcnow() > order.purchase_date + timedelta(days=30):
        raise HTTPException(status_code=400, detail="Refund period expired")

    # Check if the watch exists in the order
    watch = db.query(Watch).filter(Watch.watch_id == refund_request.watch_id).first()
    if not watch:
        raise HTTPException(status_code=404, detail="Watch not found in the order")

    # Calculate the refund amount based on the purchase price (including discount)
    refund_amount = order.product_price  # Use the purchase price stored in the order

    # Create a refund request
    refund = RefundRequest(
        order_id=refund_request.order_id,
        user_id=current_user.user_id,
        watch_id=refund_request.watch_id,
        refund_amount=refund_amount
    )
    db.add(refund)
    db.commit()
    db.refresh(refund)
    return refund


@router.get("/", response_model=List[RefundRequestResponse])
def get_refund_requests(
    db: Session = Depends(get_db),
    current_user: AppUser = Depends(get_current_user)
):
    """
    Get all refund requests made by the current user.
    """
    refunds = db.query(RefundRequest).filter(
        RefundRequest.user_id == current_user.user_id
    ).all()
    return refunds

def ensure_sales_manager(current_user: AppUser):
    """
    Utility function to check if the current user is a sales manager.
    """
    if current_user.role_id != 3:  # role_id = 3 for sales managers
        raise HTTPException(status_code=403, detail="Unauthorized: Only sales managers can perform this action")

@router.put("/{refund_id}/approve", response_model=RefundRequestResponse)
def approve_refund_request(
    refund_id: int,
    db: Session = Depends(get_db),
    current_user: AppUser = Depends(get_current_user)
):
    """
    Approve a refund request (for sales managers).
    """
    # Ensure the user is a sales manager
    ensure_sales_manager(current_user)

    # Fetch the refund request
    refund = db.query(RefundRequest).filter(
        RefundRequest.id == refund_id,
        RefundRequest.status == "pending"
    ).first()
    if not refund:
        raise HTTPException(status_code=404, detail="Refund request not found or already processed")

    # Update the product stock
    watch = db.query(Watch).filter(Watch.watch_id == refund.watch_id).first()
    if not watch:
        raise HTTPException(status_code=404, detail="Watch not found")
    watch.stock += 1

    # Approve the refund
    refund.status = "approved"
    db.commit()
    return refund


@router.delete("/{refund_id}/reject", response_model=RefundRequestResponse)
def reject_refund_request(
    refund_id: int,
    db: Session = Depends(get_db),
    current_user: AppUser = Depends(get_current_user)
):
    """
    Reject a refund request (for sales managers).
    """
    # Ensure the user is a sales manager
    ensure_sales_manager(current_user)

    # Fetch the refund request
    refund = db.query(RefundRequest).filter(
        RefundRequest.id == refund_id,
        RefundRequest.status == "pending"
    ).first()
    if not refund:
        raise HTTPException(status_code=404, detail="Refund request not found or already processed")

    # Reject the refund
    refund.status = "rejected"
    db.commit()
    return refund