import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.application import MIMEApplication
from email.mime.text import MIMEText
from typing import List
from sqlalchemy.orm import Session

from app.models.watch import Watch


def send_discount_email(
    user_email: str,
    watch_ids: List[int],
    discount_rate: float,
    db: Session,
):
    """
    Sends an email to inform the user that selected watches in their wishlist
    are now on discount.
    """
    # SMTP Configuration
    smtp_server = "smtp.gmail.com"
    smtp_port = 587
    sender_email = "watchapp308@gmail.com"
    sender_password = "bvzj mtws qvxm tsnz"  # Consider using an app-specific password or environment var

    # Fetch watch details for email body
    watches = db.query(Watch).filter(Watch.watch_id.in_(watch_ids)).all()
    if not watches:
        # If for any reason no watch details found, you might skip sending or just mention no details
        watch_list_str = "No watch details found"
    else:
        watch_list_str = ""
        for watch in watches:
            watch_list_str += f"- {watch.model} (ID: {watch.watch_id}), " \
                              f"Original Price: {watch.price / (1 - discount_rate):.2f}, " \
                              f"New Price: {watch.price:.2f}\n"

    # Email Content
    subject = "Discount Campaign for Your Wishlist Items!"
    body = f"""
    Dear Customer,

    Great news! The following watches in your wishlist are now in a discount campaign:

    {watch_list_str}

    Current discount rate: {discount_rate * 100:.1f}%

    Enjoy your discounted items!
    """

    # Build the email
    msg = MIMEMultipart()
    msg["From"] = sender_email
    msg["To"] = user_email
    msg["Subject"] = subject
    msg.attach(MIMEText(body, "plain"))

    # Optional: If you want to attach a PDF or other attachments, you can do so here.
    # For demonstration, we'll omit that step. 
    # If you want to generate a PDF, consider something like:
    #
    # pdf_data = generate_discount_pdf(watches, discount_rate)
    # attachment = MIMEApplication(pdf_data, _subtype="pdf")
    # attachment.add_header("Content-Disposition", "attachment", filename=f"Discount_Info.pdf")
    # msg.attach(attachment)

    # Send the email
    with smtplib.SMTP(smtp_server, smtp_port) as server:
        server.starttls()
        server.login(sender_email, sender_password)
        server.sendmail(sender_email, user_email, msg.as_string())