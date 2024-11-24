import logging
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.models.transaction import Transaction
from app.schemas.transaction import TransactionCreate, TransactionResponse
from app.core.database import get_db
from app.auth.jwt_auth import get_current_user
from app.models.user import AppUser
from app.models.watch import Watch
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from email.mime.application import MIMEApplication
from reportlab.pdfgen import canvas
import io

router = APIRouter(prefix="/transactions", tags=["transactions"])
logger = logging.getLogger("transaction_router")

def generate_transaction_pdf(transaction: TransactionResponse):
    """
    Generates a PDF receipt for the transaction.
    Returns the PDF content as bytes.
    """
    buffer = io.BytesIO()
    pdf = canvas.Canvas(buffer)
    pdf.setFont("Helvetica", 12)

    # Transaction header
    pdf.drawString(50, 800, f"Transaction Receipt")
    pdf.drawString(50, 780, f"Transaction ID: {transaction.transaction_id}")
    pdf.drawString(50, 760, f"Transaction Date: {transaction.transaction_date.strftime('%Y-%m-%d %H:%M:%S')}")
    pdf.drawString(50, 740, f"Buyer ID: {transaction.buyer_id}")
    pdf.drawString(50, 720, f"Seller ID: {transaction.seller_id}")
    pdf.drawString(50, 700, f"Watch ID: {transaction.watch_id}")
    pdf.drawString(50, 680, f"Amount: ${transaction.amount:.2f}")
    pdf.drawString(50, 660, f"Payment Status: {transaction.payment_status}")

    # Footer
    pdf.drawString(50, 640, "Thank you for your purchase!")
    
    pdf.save()
    buffer.seek(0)
    return buffer.read()

def send_transaction_email(transaction: TransactionResponse, buyer_email: str):
    """
    Sends a transaction receipt email to the buyer.
    """
    # SMTP Configuration
    smtp_server = "smtp.gmail.com"
    smtp_port = 587
    sender_email = "watchapp308@gmail.com"
    sender_password = "x x x x"  # Use a secure password or app-specific password

    # Email Content
    subject = f"Transaction Receipt for Watch ID #{transaction.watch_id}"
    body = f"""
    Dear Customer,

    Thank you for your purchase! Here are the details of your transaction:

    Transaction ID: {transaction.transaction_id}
    Transaction Date: {transaction.transaction_date.strftime('%Y-%m-%d %H:%M:%S')}
    Buyer ID: {transaction.buyer_id}
    Seller ID: {transaction.seller_id}
    Watch ID: {transaction.watch_id}
    Amount: ${transaction.amount:.2f}
    Payment Status: {transaction.payment_status}

    Please find your receipt attached as a PDF.

    Thank you for shopping with us!
    """

    # Build the email
    msg = MIMEMultipart()
    msg["From"] = sender_email
    msg["To"] = buyer_email
    msg["Subject"] = subject
    msg.attach(MIMEText(body, "plain"))

    # Attach PDF receipt
    pdf_content = generate_transaction_pdf(transaction)
    attachment = MIMEApplication(pdf_content, _subtype="pdf")
    attachment.add_header("Content-Disposition", "attachment", filename=f"Transaction_{transaction.transaction_id}.pdf")
    msg.attach(attachment)

    # Send the email
    with smtplib.SMTP(smtp_server, smtp_port) as server:
        server.starttls()
        server.login(sender_email, sender_password)
        server.sendmail(sender_email, buyer_email, msg.as_string())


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

        # Send confirmation email with PDF receipt
        send_transaction_email(transaction_response, current_user.email)

        logger.info("Transaction created for watch ID %s by user %s", transaction.watch_id, current_user.username)
        return transaction_response
    except Exception as e:
        db.rollback()
        logger.error("Error creating transaction: %s", str(e))
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Internal server error")

