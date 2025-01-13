from sqlalchemy import Column, Integer, String, TIMESTAMP, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from app.core.database import Base

class AppUser(Base):
    __tablename__ = "appuser"

    user_id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, nullable=False)
    email = Column(String, unique=True, nullable=False)
    password = Column(String, nullable=False)
    tax_id = Column(String, unique=True, nullable=True)  # New: Tax ID (Unique for each customer)
    home_address = Column(String, nullable=True)  # New: Home Address
    role_id = Column(Integer, ForeignKey('role.role_id'))
    created_at = Column(TIMESTAMP, default=datetime.utcnow)
    updated_at = Column(TIMESTAMP, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    role = relationship("Role")
    watches = relationship('Watch', back_populates='user')
    transactions = relationship('Transaction', back_populates='buyer', foreign_keys='Transaction.buyer_id')
    wishlist_items = relationship("Wishlist", back_populates="user")
    refund_requests = relationship("RefundRequest", back_populates="user")
    
 

