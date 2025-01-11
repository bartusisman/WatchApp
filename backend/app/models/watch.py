from sqlalchemy import (
    Column,
    Integer,
    String,
    ForeignKey,
    TIMESTAMP,
    DECIMAL,
    Text,
)
from sqlalchemy.orm import relationship
from datetime import datetime
from app.core.database import Base
from sqlalchemy.sql import expression
from sqlalchemy import Boolean

# WatchCategory join table model
class WatchCategory(Base):
    __tablename__ = "watch_category"
    
    watch_id = Column(Integer, ForeignKey("watch.watch_id"), primary_key=True)
    category_id = Column(Integer, ForeignKey("category.category_id"), primary_key=True)

# Category model
class Category(Base):
    __tablename__ = "category"
    
    category_id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    description = Column(String(255), nullable=True)
    is_deleted = Column(Boolean, default=False)

    # Relationship to watch through WatchCategory join table
    watches = relationship("Watch", secondary="watch_category", back_populates="category")

# Watch model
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
    image_data = Column(Text)
    discount_rate = Column(DECIMAL(10, 2))
    watch_cost = Column(DECIMAL(10, 2))
    created_at = Column(TIMESTAMP, default=datetime.utcnow)
    updated_at = Column(TIMESTAMP, default=datetime.utcnow)
    is_deleted = Column(Boolean, default=False, server_default=expression.false())  # New column

    # Relationships
    brand = relationship('Brand', back_populates='watches')
    condition = relationship('ConditionType')
    status = relationship('StatusType')
    user = relationship('AppUser', back_populates='watches')
    reviews = relationship('Review', back_populates='watch')
    transactions = relationship('Transaction', back_populates='watch')
    wishlisted_by = relationship("Wishlist", back_populates="watch")
    # Relationship to Category through WatchCategory
    category = relationship("Category", secondary="watch_category", back_populates="watches", uselist=False)  # uselist false implies one to one relationship?


