from pydantic import BaseModel, condecimal
from datetime import datetime

class TransactionBase(BaseModel):
    amount: condecimal(max_digits=10, decimal_places=2)
    watch_id: int
    payment_status: str

class TransactionCreate(TransactionBase):
    pass

class TransactionResponse(TransactionBase):
    transaction_id: int
    transaction_date: datetime
    buyer_id: int
    seller_id: int

    class Config:
        from_attributes = True
