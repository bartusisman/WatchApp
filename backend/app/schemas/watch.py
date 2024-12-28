from pydantic import BaseModel
from decimal import Decimal
from datetime import datetime
from typing import Optional
import base64

# Base model for Watch, used as a foundation for other models
class WatchBase(BaseModel):
    model: str
    reference_number: str
    case_material: str
    dial_color: str
    year: int
    brand_id: int
    condition_id: int
    status_id: int
    user_id: int
    description: str
    price: Decimal
    stock: int
    warranty_status: str
    distributor: str
    image_data: Optional[str]  # Binary data

class WatchCreate(BaseModel):
    model: str
    reference_number: str
    case_material: str
    dial_color: str
    year: int
    brand_id: int
    condition_id: int
    status_id: int
    description: str
    price: Decimal
    stock: int
    warranty_status: str
    distributor: str
    image_data: Optional[str]  # Binary data, optional

# Model used for updating an existing Watch entry; all fields are optional
class WatchUpdate(BaseModel):
    model: Optional[str] = None
    reference_number: Optional[str] = None
    case_material: Optional[str] = None
    dial_color: Optional[str] = None
    year: Optional[int] = None
    brand_id: Optional[int] = None
    condition_id: Optional[int] = None
    status_id: Optional[int] = None
    description: Optional[str] = None
    price: Optional[Decimal] = None
    stock: Optional[int] = None
    warranty_status: Optional[str] = None
    distributor: Optional[str] = None
    image_data: Optional[bytes] = None  # Update to Optional[bytes] for consistency

# Model for the response of a Watch entry, includes additional fields like watch_id, created_at, and updated_at
class WatchResponse(WatchBase):
    watch_id: int
    created_at: datetime
    updated_at: datetime
    is_deleted: bool
    
    # Configurations for ORM compatibility
    class Config:
        from_attributes = True

    # Method to encode image data as base64 for JSON responses
    def dict(self, **kwargs):
        data = super().dict(**kwargs)
        if self.image_data:
            data['image_data'] = base64.b64encode(self.image_data).decode('utf-8')
        return data
    
class WatchBrandResponse(BaseModel):
    watch_id: int
    model: str
    brand: str

    class Config:
        from_attributes = True
