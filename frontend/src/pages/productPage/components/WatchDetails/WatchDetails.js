import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useShoppingCart } from '../../../../context/ShoppingCartContext'; 
import './WatchDetails.css';

function WatchDetails({ watch }) {
    const { addToCart } = useShoppingCart(); 
    const navigate = useNavigate(); 

    const handleBuyNow = () => {
        const token = localStorage.getItem("token");
        if (token) {
            navigate('/mockPayment'); 
        } else {
            alert("Please log in before proceeding to payment.");
            localStorage.setItem("redirectAfterLogin", `/productpage/${watch?.reference_number}`);
            navigate('/login'); 
        }
    };
    

    return (
        <div className="product-right">
            <div className="product-header">
                <h1>{watch?.model || "temp"}</h1>
                <p className="reference">Ref. {watch?.reference_number || "temp"}</p>
            </div>

            <div className="product-price">
                <h2>{watch?.price || "temp"} TL</h2>
            </div>

            <div className="product-details">
                <div className="detail-row">
                    <span className="detail-label">Distributor</span>
                    <span className="detail-value">{watch?.distributor || "temp"}</span>
                </div>
                <div className="detail-row">
                    <span className="detail-label">Case Material</span>
                    <span className="detail-value">{watch?.case_material || "temp"}</span>
                </div>
                <div className="detail-row">
                    <span className="detail-label">Dial Color</span>
                    <span className="detail-value">{watch?.dial_color || "temp"}</span>
                </div>
                <div className="detail-row">
                    <span className="detail-label">Year</span>
                    <span className="detail-value">{watch?.year || "temp"}</span>
                </div>
                <div className="detail-row">
                    <span className="detail-label">Warranty Status</span>
                    <span className="detail-value">{watch?.warranty_status || "temp"}</span>
                </div>
            </div>

            <div className="product-actions">
                <button className="buy-button" onClick={handleBuyNow}>
                    <img src="/images/mainPage/cashIcon.png" alt="Cash" className="button-icon" />
                    <span>Buy Now</span>
                </button>
                <button className="make-offer-button">
                    <img src="/images/mainPage/cartPic.png" alt="Cart" className="button-icon" />
                    <span>Add to Cart</span>
                </button>
            </div>
        </div>
    );
}

export default WatchDetails;
