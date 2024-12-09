from pydantic import BaseModel
from datetime import datetime

class WishlistCreate(BaseModel):
    user_id: int
    watch_id: int

    class Config:
        from_attributes = True

class WishlistResponse(BaseModel):
    id: int
    user_id: int
    watch_id: int
    created_at: datetime

    class Config:
        from_attributes = True
