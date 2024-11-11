from sqlalchemy import (
    Column,
    Integer,
    LargeBinary,
    String,
    ForeignKey,
    TIMESTAMP,
    DECIMAL,
    Text
)
from sqlalchemy.orm import relationship
from datetime import datetime
from app.core.database import Base

class Watch(Base):
    __tablename__ = 'watch'

    watch_id = Column(Integer, primary_key=True, index=True)
    model = Column(String(255), nullable=False)
    reference_number = Column(String(100))
    case_material = Column(String(100))
    dial_color = Column(String(100))
    year = Column(Integer)
    brand_id = Column(Integer, ForeignKey('brand.brand_id'))
    condition_id = Column(Integer, ForeignKey('conditiontype.condition_id'))
    status_id = Column(Integer, ForeignKey('statustype.status_id'))
    user_id = Column(Integer, ForeignKey('appuser.user_id'))
    description = Column(String)
    price = Column(DECIMAL(10, 2))
    stock = Column(Integer)
    warranty_status = Column(String)
    distributor = Column(String)
    image_data = Column(Text)  # Not sure, depends on Barış
    created_at = Column(TIMESTAMP, default=datetime.utcnow)
    updated_at = Column(TIMESTAMP, default=datetime.utcnow)

    brand = relationship('Brand', back_populates='watches')
    condition = relationship('ConditionType')
    status = relationship('StatusType')
    user = relationship('AppUser', back_populates='watches')
    reviews = relationship('Review', back_populates='watch')
    transactions = relationship('Transaction', back_populates='watch')
