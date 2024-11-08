from pydantic import BaseModel
from typing import Optional

class BrandBase(BaseModel):
    name: str
    country: Optional[str]

class BrandCreate(BrandBase):
    pass

class BrandResponse(BrandBase):
    brand_id: int

    class Config:
        from_attributes = True
