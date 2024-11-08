from sqlalchemy import Column, Integer, String
from sqlalchemy.orm import relationship
from app.core.database import Base

class StatusType(Base):
    __tablename__ = 'statustype'

    status_id = Column(Integer, primary_key=True)
    status_name = Column(String(50), unique=True, nullable=False)

    listings = relationship('Watch', back_populates='status')
