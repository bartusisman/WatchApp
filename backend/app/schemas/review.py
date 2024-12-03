from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class ReviewBase(BaseModel):
    rating: int
    comment: Optional[str]

class ReviewCreate(ReviewBase):
    watch_id: int

class ReviewResponse(BaseModel):
    review_id: int
    rating: int
    comment: str
    created_at: datetime
    reviewer_id: int
    reviewer_username: str  # Add this field
    status: str

    class Config:
        orm_mode = True 
    
    class Config:
        from_attributes = True
