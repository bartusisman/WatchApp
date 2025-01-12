from sqlalchemy import Column, Integer, ForeignKey, String, TIMESTAMP, DECIMAL, func, TEXT
from sqlalchemy.orm import relationship
from app.core.database import Base

class Order(Base):
    __tablename__ = "order"
    order_id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("appuser.user_id", ondelete="CASCADE"), nullable=False)
    total_price = Column(DECIMAL(10, 2), nullable=False, default=0)
    status = Column(String(20), nullable=False, default="pending")  # e.g., pending, completed, failed
    created_at = Column(TIMESTAMP, default=func.now())
    updated_at = Column(TIMESTAMP, default=func.now(), onupdate=func.now())
    order_address = Column(String(255), nullable=True)
    invoice_pdf = Column(TEXT, nullable=True)

    items = relationship("OrderItem", back_populates="order", cascade="all, delete-orphan")
    refund_requests = relationship("RefundRequest", back_populates="order")


class OrderItem(Base):
    __tablename__ = "order_item"
    order_item_id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("order.order_id", ondelete="CASCADE"), nullable=False)
    watch_id = Column(Integer, ForeignKey("watch.watch_id", ondelete="CASCADE"), nullable=False)
    quantity = Column(Integer, nullable=False)
    price = Column(DECIMAL(10, 2), nullable=False)  # Price at the time of purchase
    created_at = Column(TIMESTAMP, default=func.now())

    order = relationship("Order", back_populates="items")
    watch = relationship("Watch")
