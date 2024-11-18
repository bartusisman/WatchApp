from sqlalchemy import Column, Integer, ForeignKey, String, TIMESTAMP, func
from sqlalchemy.orm import relationship
from app.core.database import Base

class Payment(Base):
    __tablename__ = "payment"

    payment_id = Column(Integer, primary_key=True, index=True)
    basket_id = Column(Integer, ForeignKey("basket.basket_id", ondelete="CASCADE"), nullable=False)
    user_id = Column(Integer, ForeignKey("appuser.user_id", ondelete="CASCADE"), nullable=False)
    payment_status = Column(String(20), nullable=False, default="pending")
    payment_date = Column(TIMESTAMP, default=func.now())

    basket = relationship("Basket")
