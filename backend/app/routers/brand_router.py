import logging
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.models.brand import Brand
from app.schemas.brand import BrandResponse
from app.core.database import get_db

router = APIRouter(prefix="/brands", tags=["brands"])
logger = logging.getLogger("brand_router")

# Get all brands with ID, name, and country
@router.get("/", response_model=List[BrandResponse])
def get_all_brands(db: Session = Depends(get_db)):
    try:
        brands = db.query(Brand).all()
        logger.info("Fetched all brands")
        return brands
    except Exception as e:
        logger.error("Error fetching brands: %s", str(e))
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Internal server error")
