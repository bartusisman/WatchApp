from sqlalchemy import Column, Integer, Float, String, TIMESTAMP, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from app.core.database import Base

class RefundRequest(Base):
    __tablename__ = "refund_request"

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("order.order_id"), nullable=False)
    user_id = Column(Integer, ForeignKey("appuser.user_id"), nullable=False)
    watch_id = Column(Integer, ForeignKey("watch.watch_id"), nullable=False)
    request_date = Column(TIMESTAMP, default=datetime.utcnow)
    status = Column(String, default="pending")  # 'pending', 'approved', 'rejected'
    refund_amount = Column(Float, nullable=False)

    order = relationship("Order", back_populates="refund_requests")
    user = relationship("AppUser", back_populates="refund_requests")
    watch = relationship("Watch")
