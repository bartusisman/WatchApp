from sqlalchemy import Column, Integer, DECIMAL, TIMESTAMP, ForeignKey, String
from sqlalchemy.orm import relationship
from datetime import datetime
from app.core.database import Base

class Transaction(Base):
    __tablename__ = 'transaction'

    transaction_id = Column(Integer, primary_key=True, index=True)
    transaction_date = Column(TIMESTAMP, default=datetime.utcnow)
    amount = Column(DECIMAL(10, 2))
    buyer_id = Column(Integer, ForeignKey('appuser.user_id'))
    seller_id = Column(Integer, ForeignKey('appuser.user_id'))
    watch_id = Column(Integer, ForeignKey('watch.watch_id'), unique=True)
    payment_status = Column(String(50))

    buyer = relationship('AppUser', foreign_keys=[buyer_id], back_populates='transactions')
    seller = relationship('AppUser', foreign_keys=[seller_id])
    watch = relationship('Watch', back_populates='transactions')
