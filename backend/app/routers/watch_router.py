import logging
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.models.watch import Watch
from app.schemas.watch import WatchCreate, WatchUpdate, WatchResponse
from app.core.database import get_db
from app.auth.jwt_auth import get_current_user
from app.models.user import AppUser

router = APIRouter(prefix="/watches", tags=["watches"])
logger = logging.getLogger("watch_router")

@router.get("/", response_model=list[WatchResponse])  # Get all watches
def get_all_watches(db: Session = Depends(get_db)):
    try:
        watches = db.query(Watch).all()
        logger.info("Fetched all watches")
        return [WatchResponse.from_orm(watch) for watch in watches]
    except Exception as e:
        logger.error("Error fetching watches: %s", str(e))
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Internal server error")


@router.get("/{watch_id}", response_model=WatchResponse)  # Get a specific watch
def get_watch(watch_id: int, db: Session = Depends(get_db)):
    try:
        watch = db.query(Watch).filter(Watch.watch_id == watch_id).first()
        if not watch:
            logger.warning("Watch with ID %s not found", watch_id)
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Watch not found")
        logger.info("Fetched watch with ID %s", watch_id)
        return WatchResponse.from_orm(watch)
    except Exception as e:
        logger.error("Error fetching watch with ID %s: %s", watch_id, str(e))
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Internal server error")


@router.post("/", response_model=WatchResponse, status_code=status.HTTP_201_CREATED)  # Create a watch
def create_watch(watch: WatchCreate, db: Session = Depends(get_db), current_user: AppUser = Depends(get_current_user)):
    try:
        db_watch = Watch(user_id=current_user.user_id, **watch.dict())
        db.add(db_watch)
        db.commit()
        db.refresh(db_watch)
        logger.info("Created new watch with ID %s by user %s", db_watch.watch_id, current_user.username)
        return WatchResponse.from_orm(db_watch)
    except Exception as e:
        logger.error("Error creating watch: %s", str(e))
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Internal server error")


@router.put("/{watch_id}", response_model=WatchResponse)  # Change a watch
def update_watch(watch_id: int, watch: WatchUpdate, db: Session = Depends(get_db), current_user: AppUser = Depends(get_current_user)):
    try:
        db_watch = db.query(Watch).filter(Watch.watch_id == watch_id, Watch.user_id == current_user.user_id).first()
        if not db_watch:
            logger.warning("Watch with ID %s not found for update", watch_id)
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Watch not found")
        
        for key, value in watch.dict(exclude_unset=True).items():
            setattr(db_watch, key, value)
        db.commit()
        db.refresh(db_watch)
        logger.info("Updated watch with ID %s", watch_id)
        return WatchResponse.from_orm(db_watch)
    except Exception as e:
        logger.error("Error updating watch with ID %s: %s", watch_id, str(e))
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Internal server error")


@router.delete("/{watch_id}", status_code=status.HTTP_204_NO_CONTENT)  # Delete a watch
def delete_watch(watch_id: int, db: Session = Depends(get_db), current_user: AppUser = Depends(get_current_user)):
    try:
        db_watch = db.query(Watch).filter(Watch.watch_id == watch_id, Watch.user_id == current_user.user_id).first()
        if not db_watch:
            logger.warning("Watch with ID %s not found for deletion", watch_id)
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Watch not found")
        
        db.delete(db_watch)
        db.commit()
        logger.info("Deleted watch with ID %s", watch_id)
    except Exception as e:
        logger.error("Error deleting watch with ID %s: %s", watch_id, str(e))
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Internal server error")
    
@router.get("/test")
def test_watch_table(db: Session = Depends(get_db)):
    try:
        watches = db.query(Watch).all()
        return {"count": len(watches)}
    except Exception as e:
        logger.error("Error testing watch table: %s", str(e))
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Internal server error")
    

