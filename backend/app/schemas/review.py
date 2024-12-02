from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class ReviewBase(BaseModel):
    rating: int
    comment: Optional[str]

class ReviewCreate(ReviewBase):
    watch_id: int

class ReviewResponse(ReviewBase):
    review_id: int
    created_at: datetime
    reviewer_id: int
    watch_id: int
    status: str  
    
    class Config:
        from_attributes = True
