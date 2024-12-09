from sqlalchemy import Column, Integer, ForeignKey, TIMESTAMP
from sqlalchemy.orm import relationship
from datetime import datetime
from app.core.database import Base

class Wishlist(Base):
    __tablename__ = "wishlist"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("appuser.user_id"), nullable=False)
    watch_id = Column(Integer, ForeignKey("watch.watch_id"), nullable=False)
    created_at = Column(TIMESTAMP, default=datetime.utcnow)

    user = relationship("AppUser", back_populates="wishlist_items")
    watch = relationship("Watch", back_populates="wishlisted_by")
