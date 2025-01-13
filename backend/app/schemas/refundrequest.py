from pydantic import BaseModel
from datetime import datetime

class RefundRequestCreate(BaseModel):
    order_id: int
    watch_id: int

    class Config:
        from_attributes = True

class RefundRequestResponse(BaseModel):
    id: int
    order_id: int
    user_id: int
    watch_id: int
    refund_amount: float
    status: str
    request_date: datetime

    class Config:
        from_attributes = True
        orm_mode = True
