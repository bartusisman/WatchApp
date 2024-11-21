import React, { useState } from "react";
import "./mockPayment.css";

function MockPayment({ onSuccess }) {
    const [cardNumber, setCardNumber] = useState("");
    const [expiryDate, setExpiryDate] = useState("");
    const [cvv, setCvv] = useState("");
    const [isSuccess, setIsSuccess] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        // Ödeme bilgilerini doğrulama simülasyonu
        if (cardNumber && expiryDate && cvv) {
            setIsSuccess(true);
            onSuccess(); // Başarılı olunca dışarıya bildir
        }
    };

    return (
        <div className="mock-payment-container">
            {isSuccess ? (
                <div className="payment-success">
                    <h2>Payment Successful!</h2>
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="payment-form">
                    <h2>Enter Payment Details</h2>
                    <input
                        type="text"
                        placeholder="Card Number"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        required
                    />
                    <input
                        type="text"
                        placeholder="Expiry Date (MM/YY)"
                        value={expiryDate}
                        onChange={(e) => setExpiryDate(e.target.value)}
                        required
                    />
                    <input
                        type="password"
                        placeholder="CVV"
                        value={cvv}
                        onChange={(e) => setCvv(e.target.value)}
                        required
                    />
                    <button type="submit" className="submit-payment-button">Complete Payment</button>
                </form>
            )}
        </div>
    );
}

export default MockPayment;
