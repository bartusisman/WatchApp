from pydantic import BaseModel

class CategoryResponse(BaseModel):
    category_id: int
    name: str
    description: str
    is_deleted: bool
    
    class Config:
        from_attributes = True

class CategoryCreate(BaseModel):
    name: str
    description: str