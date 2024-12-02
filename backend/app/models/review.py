from sqlalchemy import Column, Integer, String, TIMESTAMP, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from app.core.database import Base

class Review(Base):
    __tablename__ = 'review'

    review_id = Column(Integer, primary_key=True, index=True)
    rating = Column(Integer, nullable=False)
    comment = Column(String)
    created_at = Column(TIMESTAMP, default=datetime.utcnow)
    reviewer_id = Column(Integer, ForeignKey('appuser.user_id'))
    watch_id = Column(Integer, ForeignKey('watch.watch_id'))
    status = Column(String, default='pending')
    
    reviewer = relationship('AppUser')
    watch = relationship('Watch', back_populates='reviews')
