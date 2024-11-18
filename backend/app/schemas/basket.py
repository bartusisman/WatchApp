from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class BasketItemResponse(BaseModel):
    basket_item_id: int  # Add basket_item_id to the response
    watch_id: int
    quantity: int
    reference_number: str
    price: float
    image_data: Optional[str]
    added_at: datetime

    class Config:
        orm_mode = True

class BasketResponse(BaseModel):
    basket_id: int
    user_id: int
    created_at: datetime
    updated_at: datetime
    items: List[BasketItemResponse]
    total_price: float
    number_of_items: int

class BasketItemCreate(BaseModel):
    watch_id: int
    quantity: int

class BasketCreate(BaseModel):
    user_id: int
    items: List[BasketItemCreate]

    class Config:
        orm_mode = True
