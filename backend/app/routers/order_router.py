from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.models.order import Order, OrderItem
from app.models.basket import Basket, BasketItem
from app.models.watch import Watch
from app.models.user import AppUser
from app.schemas.order import OrderCreate, OrderResponse
from app.core.database import get_db
from app.auth.jwt_auth import get_current_user
from typing import List
import smtplib
import logging
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from email.mime.application import MIMEApplication
from reportlab.pdfgen import canvas
import io
import base64
from fastapi import Query
from fastapi.responses import StreamingResponse


router = APIRouter(prefix="/orders", tags=["orders"])
logger = logging.getLogger("order_router")

def generate_invoice_pdf(order: Order, db: Session):
    """
    Generates a PDF for the order invoice with watch brand and model details.
    Returns the PDF content as bytes.
    """
    buffer = io.BytesIO()
    pdf = canvas.Canvas(buffer)
    pdf.setFont("Helvetica", 12)

    # Invoice header
    pdf.drawString(50, 800, f"Invoice for Order #{order.order_id}")
    pdf.drawString(50, 780, f"Total Price: ${order.total_price:.2f}")
    pdf.drawString(50, 760, f"Status: {order.status}")
    pdf.drawString(50, 740, "Items:")

    # Invoice items
    y_position = 720
    for item in order.items:
        watch = db.query(Watch).filter(Watch.watch_id == item.watch_id).first()
        if watch:
            pdf.drawString(
                50, y_position,
                f"Watch ID: {item.watch_id},"
                f"Model: {watch.model}, Quantity: {item.quantity}, "
                f"Price: ${item.price:.2f}"
            )
        else:
            pdf.drawString(
                50, y_position,
                f"Watch ID: {item.watch_id},"
                f"Quantity: {item.quantity},"
                f"Price: ${item.price:.2f}"
            )
        y_position -= 20

    # Footer
    pdf.drawString(50, y_position - 20, "Thank you for shopping with us!")

    pdf.save()
    buffer.seek(0)
    return buffer.read()

def send_invoice_email(order: Order, user_email: str, db: Session):
    """
    Sends an invoice to the user's email address.
    """
    # SMTP Configuration
    smtp_server = "smtp.gmail.com"
    smtp_port = 587
    sender_email = "watchapp308@gmail.com"
    sender_password = "bvzj mtws qvxm tsnz"  # Use an app-specific password or secure alternative

    # Email Content
    subject = f"Invoice for Order #{order.order_id}"
    body = f"""
    Dear Customer,

    Thank you for your order! Here are the details of your purchase:

    Order ID: {order.order_id}
    Total Price: ${order.total_price:.2f}
    Status: {order.status}

    Items:
    """
    for item in order.items:
        watch = db.query(Watch).filter(Watch.watch_id == item.watch_id).first()
        body += f"- Watch ID: {item.watch_id}, Model: {watch.model}, Quantity: {item.quantity}, Price: ${item.price:.2f}\n"

    body += "\nThank you for shopping with us!"

    # Build the email
    msg = MIMEMultipart()
    msg["From"] = sender_email
    msg["To"] = user_email
    msg["Subject"] = subject
    msg.attach(MIMEText(body, "plain"))

    # Attach a PDF invoice
    pdf_content = generate_invoice_pdf(order, db)
    attachment = MIMEApplication(pdf_content, _subtype="pdf")
    attachment.add_header("Content-Disposition", "attachment", filename=f"Invoice_{order.order_id}.pdf")
    msg.attach(attachment)

    # Send the email
    with smtplib.SMTP(smtp_server, smtp_port) as server:
        server.starttls()
        server.login(sender_email, sender_password)
        server.sendmail(sender_email, user_email, msg.as_string())

@router.post("/", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
def create_order(order_data: OrderCreate, db: Session = Depends(get_db), current_user: AppUser = Depends(get_current_user)):
    """
    Create an order from the given basket. Reduce stock and delete the basket.
    """
    # Fetch the basket
    basket = db.query(Basket).filter(Basket.basket_id == order_data.basket_id).first()
    if not basket:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Basket not found")

    if not basket.items:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Basket is empty")

    # Calculate total price and validate stock
    total_price = 0
    for item in basket.items:
        watch = db.query(Watch).filter(Watch.watch_id == item.watch_id).first()
        if not watch:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Watch with ID {item.watch_id} not found")
        if watch.stock < item.quantity:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST,
                                detail=f"Insufficient stock for watch {item.watch_id}")
        total_price += watch.price * item.quantity

    # Determine the order address
    order_address = order_data.order_address or current_user.home_address
    if not order_address:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Order address is required and could not be determined"
        )

    # Create the order
    order = Order(
        user_id=basket.user_id,
        total_price=total_price,
        status="processing",
        order_address=order_address
    )
    db.add(order)
    db.flush()  # Generate order_id

    # Add items to the order and deduct stock
    try:
        for item in basket.items:
            watch = db.query(Watch).filter(Watch.watch_id == item.watch_id).first()
            watch.stock -= item.quantity  # Deduct stock

            order_item = OrderItem(
                order_id=order.order_id,
                watch_id=item.watch_id,
                quantity=item.quantity,
                price=watch.price
            )
            db.add(order_item)

        # Generate the invoice PDF
        pdf_content = generate_invoice_pdf(order, db)
        encoded_pdf = base64.b64encode(pdf_content).decode('utf-8')

        # Save the encoded PDF in the order table
        order.invoice_pdf = encoded_pdf

        # Delete the basket after successfully creating the order
        db.delete(basket)

        # Commit transaction
        db.commit()
        db.refresh(order)  # Refresh to include all relationships

        # Send the invoice email
        send_invoice_email(order, current_user.email, db)

    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error creating order: {str(e)}"
        )

    # Return the created order
    return {
        "order_id": order.order_id,
        "user_id": order.user_id,
        "total_price": float(order.total_price),
        "status": order.status,
        "created_at": order.created_at,
        "updated_at": order.updated_at,
        "order_address": order.order_address,
        "invoice_pdf": order.invoice_pdf,  # Include the PDF in the response
        "items": [
            {
                "order_item_id": item.order_item_id,
                "watch_id": item.watch_id,
                "quantity": item.quantity,
                "price": float(item.price),
            } for item in order.items
        ]
    }


@router.get("/user/{user_id}", response_model=List[OrderResponse])
def get_orders(user_id: int, db: Session = Depends(get_db)):
    """
    Fetch all orders for a specific user.
    """
    orders = db.query(Order).filter(Order.user_id == user_id).all()
    if not orders:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No orders found for this user")
    return orders


@router.get("/{order_id}", response_model=OrderResponse)
def get_order(order_id: int, db: Session = Depends(get_db)):
    """
    Fetch details of a specific order.
    """
    order = db.query(Order).filter(Order.order_id == order_id).first()
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")
    return order

@router.post("/cancel/{order_id}")
def cancel_order(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: AppUser = Depends(get_current_user)
):
    """
    Cancel an order by deleting it if it's still processing.
    Only the order owner or an Admin (role_id = 1) can cancel the order.
    """
    # 1. Fetch the Order
    order = db.query(Order).filter(Order.order_id == order_id).first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found."
        )

    # 2. Authorization Check
    if order.user_id != current_user.user_id and current_user.role_id != 1:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to cancel this order."
        )

    # 3. Check Order Status
    if order.status != "processing":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only orders with status 'processing' can be canceled."
        )

    # 4. Restore Stock for Each Item
    for item in order.items:
        watch = db.query(Watch).filter(Watch.watch_id == item.watch_id).first()
        if watch:
            watch.stock += item.quantity
            logger.info(f"Restored {item.quantity} units of Watch ID {item.watch_id} to stock.")

    # 5. Delete the Order and Its Items # Deletes the order and its related items (if cascade is configured)

    # 6. Commit the Transaction
    db.delete(order)
    db.commit()
    
      # Clear the session cache


    logger.info(f"Order ID {order.order_id} has been deleted by User ID {current_user.user_id}.")

    return {
        "message": f"Order ID {order.order_id} has been successfully deleted.",
        "order_id": order.order_id
    }


'''
@router.post("/", response_model=TransactionResponse, status_code=status.HTTP_201_CREATED)
def create_transaction(transaction: TransactionCreate, db: Session = Depends(get_db), current_user: AppUser = Depends(get_current_user)):
    """
    Create a transaction for a watch. Updates watch status and sends confirmation email.
    """
    try:
        db_watch = db.query(Watch).filter(Watch.watch_id == transaction.watch_id).first()
        if not db_watch or db_watch.user_id == current_user.user_id:
            logger.warning("Transaction creation failed: Invalid watch ID %s or self-purchase attempt", transaction.watch_id)
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Cannot purchase this watch")

        db_transaction = Transaction(
            amount=transaction.amount,
            buyer_id=current_user.user_id,
            seller_id=db_watch.user_id,
            watch_id=transaction.watch_id,
            payment_status=transaction.payment_status
        )
        db.add(db_transaction)
        db_watch.status_id = 2  # Assuming 2 indicates "sold"
        db.commit()
        db.refresh(db_transaction)

        # Convert the transaction to a response model
        transaction_response = TransactionResponse(
            transaction_id=db_transaction.transaction_id,
            transaction_date=db_transaction.transaction_date,
            buyer_id=db_transaction.buyer_id,
            seller_id=db_transaction.seller_id,
            watch_id=db_transaction.watch_id,
            amount=float(db_transaction.amount),
            payment_status=db_transaction.payment_status
        )
'''


@router.get("/deliveries", response_model=List[dict])
def get_delivery_list(
    status: str = Query(None, description="Filter deliveries by status (processing, in-transit, delivered)"),
    db: Session = Depends(get_db),
    current_user: AppUser = Depends(get_current_user)
):
    """
    Retrieve a list of deliveries, optionally filtered by status.
    Only Product Managers (role_id = 2) can view this.
    """
    try:
        print(f"Current user role: {current_user.role_id}")  # Debug log
        print(f"Current user: {current_user.email}")  # Debug log

        query = db.query(Order)
        
        # Debug: Print all orders and their statuses
        all_orders = query.all()
        print(f"Total orders in database: {len(all_orders)}")
        for order in all_orders:
            print(f"Order ID: {order.order_id}, Status: {order.status}")

        if status and status != "":
            query = query.filter(Order.status == status)
            print(f"Filtering by status: {status}")  # Debug log

        deliveries = query.all()
        print(f"Filtered deliveries count: {len(deliveries)}")  # Debug log

        result = [
            {
                "delivery_id": order.order_id,
                "customer_id": order.user_id,
                "delivery_address": order.order_address,
                "products": [
                    {
                        "order_item_id": item.order_item_id,
                        "watch_id": item.watch_id,
                        "quantity": item.quantity,
                        "price": float(item.price)
                    } for item in order.items
                ],
                "total_price": float(order.total_price),
                "status": order.status,
                "created_at": order.created_at,
                "updated_at": order.updated_at
            }
            for order in deliveries
        ]
        print(f"Returning {len(result)} orders")  # Debug log
        return result
    except Exception as e:
        print(f"Error in get_delivery_list: {str(e)}")  # Debug log
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Internal server error: {str(e)}"
        )

@router.get("/deliveries/{order_id}", response_model=dict)
def get_delivery_details(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: AppUser = Depends(get_current_user)
):
    """
    View detailed delivery information for a specific order.
    Only Product Managers (role_id = 2) can access this.
    """
    if current_user.role_id != 2:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only Product Managers can view delivery details."
        )

    order = db.query(Order).join(AppUser).filter(Order.order_id == order_id).first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Delivery not found for this order."
        )

    return {
        "delivery_id": order.order_id,
        "customer_id": order.user_id,
        "delivery_address": order.order_address,
        "products": [
            {
                "order_item_id": item.order_item_id,
                "watch_id": item.watch_id,
                "quantity": item.quantity,
                "price": float(item.price)
            } for item in order.items
        ],
        "total_price": float(order.total_price),
        "status": order.status,
        "created_at": order.created_at,
        "updated_at": order.updated_at
    }

@router.put("/deliveries/{order_id}/status")
def update_delivery_status(
    order_id: int,
    status: str,
    db: Session = Depends(get_db),
    current_user: AppUser = Depends(get_current_user)
):
    """
    Update the delivery status of an order.
    Valid statuses: processing, in-transit, delivered
    Only Product Managers (role_id = 2) can perform this.
    """
    valid_statuses = ["processing", "in-transit", "delivered"]

    if current_user.role_id != 2:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only Product Managers can update delivery status."
        )

    if status not in valid_statuses:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid status. Valid statuses are: {', '.join(valid_statuses)}"
        )

    order = db.query(Order).filter(Order.order_id == order_id).first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found."
        )

    order.status = status
    db.commit()
    db.refresh(order)

    return {
        "message": f"Order delivery status updated to '{status}'.",
        "order_id": order.order_id,
        "status": order.status
    }

@router.get("/{order_id}/invoice/pdf")
def download_invoice_pdf(
    order_id: int,
    db: Session = Depends(get_db)
):
    """
    Generate and download the PDF for a specific invoice.
    """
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

@router.get("/", response_model=List[dict])
def get_all_orders(
    db: Session = Depends(get_db),
    current_user: AppUser = Depends(get_current_user)
):
    """
    Retrieve all orders from the database.
    """
    try:
        print("=== Debug Info ===")
        print(f"Current user role: {current_user.role_id}")
        print(f"Current user email: {current_user.email}")

        # Get all orders
        orders = db.query(Order).all()
        print(f"\nTotal orders found: {len(orders)}")
        
        if orders:
            print("\nOrder details:")
            for order in orders:
                print(f"Order ID: {order.order_id}")
                print(f"Status: {order.status}")
                print(f"User ID: {order.user_id}")
                print(f"Total Price: {order.total_price}")
                print("---")
        else:
            print("No orders found in database")

        result = [
            {
                "delivery_id": order.order_id,
                "customer_id": order.user_id,
                "delivery_address": order.order_address,
                "products": [
                    {
                        "order_item_id": item.order_item_id,
                        "watch_id": item.watch_id,
                        "quantity": item.quantity,
                        "price": float(item.price)
                    } for item in order.items
                ],
                "total_price": float(order.total_price),
                "status": order.status,
                "created_at": order.created_at,
                "updated_at": order.updated_at
            }
            for order in orders
        ]
        
        print(f"\nReturning {len(result)} orders")
        print("=== End Debug Info ===")
        return result
        
    except Exception as e:
        print(f"Error in get_all_orders: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Internal server error: {str(e)}"
        )
