from sqlalchemy import Column, Integer, String
from sqlalchemy.orm import relationship
from app.core.database import Base

class Brand(Base):
    __tablename__ = 'brand'

    brand_id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), unique=True, nullable=False)
    country = Column(String(100))

    watches = relationship('Watch', back_populates='brand')
