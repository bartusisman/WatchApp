import React from 'react';
import './StockDisplay.css';

function StockDisplay({ stock }) {
    const isInStock = stock > 0;
    
    return (
        <div className={`stock-display ${isInStock ? 'in-stock' : 'out-of-stock'}`}>
            {isInStock ? (
                <>
                    <span className="stock-icon">✓</span>
                    <span className="stock-text">In Stock ({stock} available)</span>
                </>
            ) : (
                <>
                    <span className="stock-icon">✕</span>
                    <span className="stock-text">Out of Stock</span>
                </>
            )}
        </div>
    );
}

export default StockDisplay;