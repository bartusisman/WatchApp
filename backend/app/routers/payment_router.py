from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.models.basket import Basket, BasketItem
from app.models.watch import Watch
from app.models.payment import Payment
from app.schemas.payment import PaymentCreate, PaymentResponse
from app.core.database import get_db

router = APIRouter(prefix="/payment", tags=["payment"])


@router.post("/", response_model=PaymentResponse, status_code=status.HTTP_201_CREATED)
def process_payment(payment_data: PaymentCreate, db: Session = Depends(get_db)):
    """
    Process payment for a given basket. If payment succeeds:
    - Deduct quantities from the watch table.
    - Mark payment as completed.
    - Delete the basket for the user.
    """
    # Fetch the basket
    basket = db.query(Basket).filter(Basket.basket_id == payment_data.basket_id).first()
    if not basket:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Basket not found")

    if not basket.items:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Basket is empty")

    # Check if payment already exists
    existing_payment = db.query(Payment).filter(Payment.basket_id == basket.basket_id).first()
    if existing_payment:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Payment already processed for this basket")

    # Check stock availability
    for item in basket.items:
        watch = db.query(Watch).filter(Watch.watch_id == item.watch_id).first()
        if not watch:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Watch with ID {item.watch_id} not found")
        if watch.stock < item.quantity:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST,
                                detail=f"Not enough stock for watch {watch.watch_id} (available: {watch.stock}, requested: {item.quantity})")

    # Process payment
    try:
        # Deduct stock for each item in the basket
        for item in basket.items:
            watch = db.query(Watch).filter(Watch.watch_id == item.watch_id).first()
            watch.stock -= item.quantity

        # Create a payment record
        payment = Payment(basket_id=basket.basket_id, user_id=basket.user_id, payment_status="completed")
        db.add(payment)

        # Delete the basket
        db.delete(basket)

        # Commit the transaction
        db.commit()

        # Return payment details
        return {
            "payment_id": payment.payment_id,
            "basket_id": basket.basket_id,
            "user_id": basket.user_id,
            "payment_status": payment.payment_status,
            "payment_date": payment.payment_date,
        }

    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Payment failed: {str(e)}")


@router.get("/{payment_id}", response_model=PaymentResponse)
def get_payment(payment_id: int, db: Session = Depends(get_db)):
    """
    Retrieve payment details by payment ID.
    """
    payment = db.query(Payment).filter(Payment.payment_id == payment_id).first()
    if not payment:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Payment not found")
    return payment
