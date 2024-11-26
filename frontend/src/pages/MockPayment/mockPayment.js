import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./mockPayment.css";

function MockPayment() {
    const [cardNumber, setCardNumber] = useState("");
    const [cvv, setCvv] = useState("");
    const [expiryDate, setExpiryDate] = useState("");
    const [nameOnCard, setNameOnCard] = useState("");
    const [error, setError] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) {
            alert("Please log in before making a payment.");
            navigate("/login");
        }
    }, [navigate]);

    const handleSubmit = (e) => {
        e.preventDefault();
        setError("");

        if (!/^\d{11}$/.test(cardNumber)) {
            setError("Card number must be 11 digits.");
            return;
        }

        if (!/^\d{3}$/.test(cvv)) {
            setError("CVV must be 3 digits.");
            return;
        }

      
        if (!/^\d{2}\/\d{2}$/.test(expiryDate)) {
            setError("Expiry date must be in MM/YY format.");
            return;
        }

     
        if (nameOnCard.trim() === "") {
            setError("Name on card is required.");
            return;
        }

     
        alert("Payment successful! Thank you for your purchase.");
        navigate("/");
    };

    const handleCardNumberInput = (e) => {
        const value = e.target.value.replace(/\D/g, '');
        if (value.length <= 11) {
            setCardNumber(value);
        }
    };

    const handleExpiryDate = (e) => {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length > 2) {
            value = value.slice(0, 2) + '/' + value.slice(2, 4);
        }
        if (value.length <= 5) {
            setExpiryDate(value);
        }
    };

    return (
        <div className="payment-container">
            <div className="payment-card">
            
                <div className="payment-header">
                    <h1>Payment</h1>
                    <button className="cancel-button" onClick={() => navigate("/")}>
                        Cancel
                    </button>
                </div>

          
                <div className="payment-title">
                    <img src="/images/payment/creditcard.jpg" alt="Card Illustration" className="card-image" />
                    <h2>Pay with card</h2>
                </div>

                {error && <p className="payment-error">{error}</p>}

                {/* Form */}
                <form onSubmit={handleSubmit} className="payment-form">
                    {/* Card Number */}
                    <div className="payment-form-group">
                        <label>Card number</label>
                        <input
                            type="text"
                            value={cardNumber}
                            onChange={handleCardNumberInput}
                            maxLength="11"
                            placeholder="1234 5678 901"
                            required
                        />
                        <div className="card-icons">
                            <img src="/images/payment/Image.jpg" alt="Visa" />
                            <img src="/images/payment/master.jpg" alt="MasterCard" />
                            <img src="/images/payment/card.jpg" alt="Amex" />
                        </div>
                    </div>

               
                    <div className="payment-row">
                        <div className="payment-form-group half-width">
                            <label>Expiry date</label>
                            <input
                                type="text"
                                value={expiryDate}
                                onChange={handleExpiryDate}
                                placeholder="MM/YY"
                                maxLength="5"
                                required
                            />
                        </div>
                        <div className="payment-form-group half-width">
                            <label>Security code</label>
                            <input
                                type="text"
                                value={cvv}
                                onChange={(e) => setCvv(e.target.value)}
                                maxLength="3"
                                placeholder="3 digits"
                                required
                            />
                        </div>
                    </div>

                    
                    <div className="payment-form-group">
                        <label>Name on card</label>
                        <input
                            type="text"
                            value={nameOnCard}
                            onChange={(e) => setNameOnCard(e.target.value)}
                            required
                        />
                    </div>

                    <button type="submit" className="payment-submit-button">
                        Pay Now
                    </button>
                </form>
            </div>
        </div>
    );
}

export default MockPayment;
