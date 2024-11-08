import logging
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.models.transaction import Transaction
from app.schemas.transaction import TransactionCreate, TransactionResponse
from app.core.database import get_db
from app.auth.jwt_auth import get_current_user
from app.models.user import AppUser
from app.models.watch import Watch

router = APIRouter(prefix="/transactions", tags=["transactions"])
logger = logging.getLogger("transaction_router")

@router.post("/", response_model=TransactionResponse, status_code=status.HTTP_201_CREATED)
def create_transaction(transaction: TransactionCreate, db: Session = Depends(get_db), current_user: AppUser = Depends(get_current_user)):
    try:
        db_watch = db.query(Watch).filter(Watch.watch_id == transaction.watch_id).first()
        if not db_watch or db_watch.user_id == current_user.user_id:
            logger.warning("Transaction creation failed: Invalid watch ID %s or self-purchase attempt", transaction.watch_id)
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Cannot purchase this watch")

        db_transaction = Transaction(
            amount=transaction.amount,
            buyer_id=current_user.user_id,
            seller_id=db_watch.user_id,
            watch_id=transaction.watch_id,
            payment_status=transaction.payment_status
        )
        db.add(db_transaction)
        db_watch.status_id = 2  # Assuming 2 indicates "sold"
        db.commit()
        db.refresh(db_transaction)
        logger.info("Transaction created for watch ID %s by user %s", transaction.watch_id, current_user.username)
        return db_transaction
    except Exception as e:
        logger.error("Error creating transaction: %s", str(e))
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Internal server error")
