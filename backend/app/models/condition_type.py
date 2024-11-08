from sqlalchemy import Column, Integer, String
from sqlalchemy.orm import relationship
from app.core.database import Base

class ConditionType(Base):
    __tablename__ = 'conditiontype'

    condition_id = Column(Integer, primary_key=True)
    condition_name = Column(String(50), unique=True, nullable=False)

    listings = relationship('Watch', back_populates='condition')
