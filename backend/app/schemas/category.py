from pydantic import BaseModel

class CategoryResponse(BaseModel):
    category_id: int
    name: str
    description: str

    class Config:
        from_attributes = True
