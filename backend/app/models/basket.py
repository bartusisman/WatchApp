from sqlalchemy import Column, Integer, ForeignKey, DateTime, func
from sqlalchemy.orm import relationship
from app.core.database import Base

class Basket(Base):
    __tablename__ = "basket"
    basket_id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("appuser.user_id", ondelete="CASCADE"), nullable=False)
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())

    items = relationship("BasketItem", back_populates="basket", cascade="all, delete-orphan")


class BasketItem(Base):
    __tablename__ = "basket_item"
    basket_item_id = Column(Integer, primary_key=True, index=True)
    basket_id = Column(Integer, ForeignKey("basket.basket_id", ondelete="CASCADE"), nullable=False)
    watch_id = Column(Integer, ForeignKey("watch.watch_id", ondelete="CASCADE"), nullable=False)
    quantity = Column(Integer, nullable=False)
    added_at = Column(DateTime, default=func.now())

    basket = relationship("Basket", back_populates="items")
