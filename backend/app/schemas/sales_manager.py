from pydantic import BaseModel, Field
from typing import List


class DiscountRequest(BaseModel):
    discount_rate: float = Field(..., gt=0, lt=1, description="Discount rate as a float between 0 and 1 (e.g., 0.2 for 20%).")
    watch_ids: List[int] = Field(..., description="List of watch IDs to apply the discount.")