from sqlalchemy import Column, Integer, String, TIMESTAMP
from app.core.database import Base
from datetime import datetime

class AppUser(Base):
    __tablename__ = "appuser"
    
    user_id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, nullable=False)
    email = Column(String, unique=True, nullable=False)
    password = Column(String, nullable=False)
    role_id = Column(Integer)
    created_at = Column(TIMESTAMP, default=datetime.utcnow)
    updated_at = Column(TIMESTAMP, default=datetime.utcnow)
