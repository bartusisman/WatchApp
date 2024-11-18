from pydantic import BaseModel
from datetime import datetime

class PaymentCreate(BaseModel):
    basket_id: int

class PaymentResponse(BaseModel):
    payment_id: int
    basket_id: int
    user_id: int
    payment_status: str
    payment_date: datetime

    class Config:
        orm_mode = True
