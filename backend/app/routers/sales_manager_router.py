import logging
from app.schemas.refundrequest import RefundRequestResponse
from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks, Query
from sqlalchemy.orm import Session
from sqlalchemy.sql import func
from datetime import date, datetime
import io
from fastapi.responses import StreamingResponse
from typing import List

from app.models.user import AppUser
from app.models.watch import Watch
from app.models.wishlist import Wishlist
from app.models.order import Order, OrderItem
from app.models.refundrequest import RefundRequest
from app.core.database import get_db
from app.auth.jwt_auth import get_current_user
from app.utils.emails import send_discount_email
from app.schemas.sales_manager import DiscountRequest
from reportlab.pdfgen import canvas

logger = logging.getLogger("sales_manager_router")

router = APIRouter(prefix="/sales-manager", tags=["Sales Manager"])


# ✅ **1. Apply Discounts to Selected Watches**
from decimal import Decimal  # Import Decimal

@router.post("/apply-discount")
def apply_discount(
    discount_data: DiscountRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: AppUser = Depends(get_current_user),
):
    """
    Applies a discount to the selected watches and notifies users with those watches in their wishlist.
    """
    if current_user.role_id != 3:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only sales managers can apply discounts."
        )

    discount_rate = Decimal(discount_data.discount_rate)  # Convert discount_rate to Decimal
    watch_ids = discount_data.watch_ids

    if not watch_ids:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No watch_ids provided."
        )

    watches = db.query(Watch).filter(Watch.watch_id.in_(watch_ids)).all()
    if not watches:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No watches found for the given watch_ids."
        )

    updated_watch_ids = []
    for watch in watches:
        if watch.price is None:
            continue
        watch.price = watch.price * (1 - discount_rate)  # Perform the calculation safely
        watch.discount_rate = discount_rate
        updated_watch_ids.append(watch.watch_id)
    db.commit()

    logger.info(f"Discount of {discount_rate * 100:.1f}% applied to watch_ids: {updated_watch_ids}")

    wishlist_entries = db.query(Wishlist).filter(Wishlist.watch_id.in_(updated_watch_ids)).all()
    unique_user_ids = set(item.user_id for item in wishlist_entries)

    if unique_user_ids:
        users_to_notify = db.query(AppUser).filter(AppUser.user_id.in_(unique_user_ids)).all()
        for user in users_to_notify:
            background_tasks.add_task(send_discount_email, user.email, updated_watch_ids, discount_rate, db)

    return {
        "message": "Discount applied successfully. Email notifications have been scheduled.",
        "discount_rate": discount_rate,
        "discounted_watch_ids": updated_watch_ids
    }



from fastapi.responses import JSONResponse

@router.get("/invoices", response_model=List[dict])
def get_invoices_by_date_range(
    start_date: date = Query(...),
    end_date: date = Query(...),
    db: Session = Depends(get_db),
    current_user: AppUser = Depends(get_current_user)
):
    """
    Retrieve all invoices within a given date range.
    """
    if current_user.role_id != 3:  # Only accessible to sales managers
        raise HTTPException(status_code=403, detail="Unauthorized access")

    invoices = db.query(Order).filter(Order.created_at.between(start_date, end_date)).all()
    if not invoices:
        return JSONResponse(content={"message": "No invoices found in the given range"}, status_code=404)

    return [
        {
            "order_id": order.order_id,
            "user_id": order.user_id,
            "total_price": float(order.total_price),
            "status": order.status,
            "created_at": order.created_at,
            "items": [
                {
                    "order_item_id": item.order_item_id,
                    "watch_id": item.watch_id,
                    "watch_model": db.query(Watch).filter(Watch.watch_id == item.watch_id).first().model,
                    "quantity": item.quantity,
                    "price": float(item.price),
                }
                for item in order.items
            ],
        }
        for order in invoices
    ]


# ✅ **3. Export Invoices as PDF**
from io import BytesIO
from fastapi.responses import StreamingResponse
from reportlab.pdfgen import canvas

@router.get("/invoices/pdf")
def export_invoices_to_pdf(
    start_date: date = Query(...),
    end_date: date = Query(...),
    db: Session = Depends(get_db),
    current_user: AppUser = Depends(get_current_user)
):
    """
    Generate and download a PDF containing all invoices within the date range.
    """
    if current_user.role_id != 3:
        raise HTTPException(status_code=403, detail="Unauthorized access")

    invoices = db.query(Order).filter(Order.created_at.between(start_date, end_date)).all()
    if not invoices:
        raise HTTPException(status_code=404, detail="No invoices found in the given date range")

    buffer = BytesIO()
    pdf = canvas.Canvas(buffer)
    pdf.setFont("Helvetica", 12)
    y_position = 800
    pdf.drawString(50, y_position, f"Invoice Report: {start_date} to {end_date}")
    y_position -= 20

    for order in invoices:
        pdf.drawString(50, y_position, f"Order ID: {order.order_id}, Total: ${order.total_price:.2f}")
        y_position -= 20
        for item in order.items:
            pdf.drawString(70, y_position, f"- Item: {item.watch_id}, Quantity: {item.quantity}, Price: ${item.price:.2f}")
            y_position -= 20
        y_position -= 10  # Space between orders

    pdf.save()
    buffer.seek(0)
    return StreamingResponse(buffer, media_type="application/pdf", headers={
        "Content-Disposition": f"attachment; filename=invoices_{start_date}_to_{end_date}.pdf"
    })

@router.get("/invoices/{order_id}/pdf")
def download_invoice_pdf(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: AppUser = Depends(get_current_user)
):
    """
    Generate and download the PDF for a specific invoice.
    """
    if current_user.role_id != 3:
        raise HTTPException(status_code=403, detail="Only Sales Managers can access this data.")

    order = db.query(Order).filter(Order.order_id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Invoice not found.")

    buffer = io.BytesIO()
    pdf = canvas.Canvas(buffer)
    pdf.setFont("Helvetica", 12)
    pdf.drawString(50, 800, f"Invoice for Order ID: {order.order_id}")
    pdf.drawString(50, 780, f"Customer ID: {order.user_id}")
    pdf.drawString(50, 760, f"Address: {order.order_address}")
    pdf.drawString(50, 740, f"Total Price: ${float(order.total_price):.2f}")
    pdf.drawString(50, 720, f"Order Status: {order.status}")
    y_position = 700

    for item in order.items:
        watch = db.query(Watch).filter(Watch.watch_id == item.watch_id).first()
        pdf.drawString(
            70,
            y_position,
            f"- Watch Model: {watch.model}, Quantity: {item.quantity}, Price: ${float(item.price):.2f}"
        )
        y_position -= 20

    pdf.save()
    buffer.seek(0)

    return StreamingResponse(
        buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=invoice_{order_id}.pdf"}
    )

# ✅ **4. Revenue, Profit, and Loss Summary**
from sqlalchemy import select

@router.get("/invoices/summary")
def get_invoice_summary(
    start_date: date = Query(...),
    end_date: date = Query(...),
    db: Session = Depends(get_db),
    current_user: AppUser = Depends(get_current_user),
):
    """
    Get a summary of revenue, profit, and loss for a given period.
    """
    if current_user.role_id != 3:
        raise HTTPException(status_code=403, detail="Only Sales Managers can access this data.")

    # Revenue calculation
    revenue = db.query(func.sum(Order.total_price)) \
        .filter(Order.created_at.between(start_date, end_date)).scalar()

    # Profit calculation: Explicitly join Order, OrderItem, and Watch
    profit = db.query(
        func.sum(OrderItem.quantity * (Watch.price - Watch.watch_cost))
    ).select_from(Order).join(OrderItem, OrderItem.order_id == Order.order_id) \
        .join(Watch, Watch.watch_id == OrderItem.watch_id) \
        .filter(Order.created_at.between(start_date, end_date)).scalar()

    return {
        "start_date": start_date,
        "end_date": end_date,
        "total_revenue": float(revenue or 0),
        "total_profit": float(profit or 0),
    }


# ✅ **5. Manually Update a Single Watch Price**
@router.put("/update-price/{watch_id}")
def update_price(
    watch_id: int,
    new_price: float = Query(..., description="The new price for the watch."),
    db: Session = Depends(get_db),
    current_user: AppUser = Depends(get_current_user)
):
    """
    Manually update the price of a single watch.
    """
    if current_user.role_id != 3:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only sales managers can update prices."
        )

    watch = db.query(Watch).filter(Watch.watch_id == watch_id).first()
    if not watch:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Watch with id {watch_id} not found."
        )

    old_price = watch.price
    watch.price = new_price
    db.commit()

    logger.info(f"Price updated for watch_id {watch_id}: {old_price} -> {new_price}")

    return {
        "message": f"Price updated successfully for watch_id {watch_id}.",
        "watch_id": watch_id,
        "model": watch.model,
        "old_price": old_price,
        "new_price": new_price
    }

@router.get("/refunds/pending", response_model=List[RefundRequestResponse])
def get_all_pending_refund_requests(
    db: Session = Depends(get_db),
    current_user: AppUser = Depends(get_current_user)
):
    """
    Get all pending refund requests (for sales managers).
    """
    if current_user.role_id != 3:  # role_id = 3 for sales managers
        raise HTTPException(status_code=403, detail="Unauthorized: Only sales managers can access this endpoint")

    refunds = db.query(RefundRequest).filter(RefundRequest.status == "pending").all()
    return refunds