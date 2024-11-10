import React from 'react';
import './WatchDetails.css';

function WatchDetails({ watch }) {
    return (
        <div className="product-right">
            <div className="product-header">
                <h1>{watch?.name || "temp"}</h1>
                <p className="reference">Ref. {watch?.reference || "temp"}</p>
            </div>

            <div className="product-price">
                <h2>{watch?.price || "temp"} TL</h2>
            </div>

            <div className="product-details">
                <div className="detail-row">
                    <span className="detail-label">Condition</span>
                    <span className="detail-value">{watch?.condition || "temp"}</span>
                </div>
                <div className="detail-row">
                    <span className="detail-label">Case Material</span>
                    <span className="detail-value">{watch?.caseMaterial || "temp"}</span>
                </div>
                <div className="detail-row">
                    <span className="detail-label">Dial Color</span>
                    <span className="detail-value">{watch?.dialColor || "temp"}</span>
                </div>
                <div className="detail-row">
                    <span className="detail-label">Year</span>
                    <span className="detail-value">{watch?.year || "temp"}</span>
                </div>
                <div className="detail-row">
                    <span className="detail-label">Warranty Status</span>
                    <span className="detail-value">{watch?.warrantyStatus || "temp"}</span>
                </div>
            </div>

            <div className="product-actions">
                <button className="buy-button">Buy Now</button>
                <button className="make-offer-button">Add to Cart</button>
            </div>
        </div>
    );
}

export default WatchDetails;