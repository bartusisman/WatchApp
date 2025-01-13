from pydantic import BaseModel
from typing import List
from datetime import datetime


class OrderItemResponse(BaseModel):
    order_item_id: int
    watch_id: int
    quantity: int
    price: float

    class Config:
        orm_mode = True


class OrderResponse(BaseModel):
    order_id: int
    user_id: int
    total_price: float
    status: str
    created_at: datetime
    updated_at: datetime
    order_address: str
    invoice_pdf: str 
    items: List[OrderItemResponse]

    class Config:
        orm_mode = True


class OrderCreate(BaseModel):
    basket_id: int
    order_address: str

    class Config:
        orm_mode = True
