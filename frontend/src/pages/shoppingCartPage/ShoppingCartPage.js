import React, { useState } from 'react';
import { useShoppingCart } from '../../context/ShoppingCartContext';
import './ShoppingCartPage.css';
import Header from '../../components/common/Header/Header';
import MockPayment from '../MockPayment/mockPayment';
import { base64ToImageUrl } from '../../utilities/imageUtils';
import { PLACEHOLDER_WATCH_IMAGE } from '../../constants/images';

const ShoppingCartPage = () => {
    const { cart, clearCart } = useShoppingCart();
    const [showPayment, setShowPayment] = useState(false);

    const handlePaymentSuccess = () => {
        alert("Payment completed successfully!");
        setShowPayment(false);
    };

    return (
        <div className="shopping-cart-page">
            <Header />
            <div className="shopping-cart-container">
                <h1>Your Shopping Cart</h1>
                {cart.length === 0 ? (
                    <p className="empty-cart">Your cart is empty. Add some items!</p>
                ) : (
                    <>
                        <div className="cart-items-grid">
                            {cart.map((item, index) => (
                                <div key={index} className="cart-item-card">
                                    <div className="cart-item-image-container">
                                        <img
                                            src={item.image_data ? base64ToImageUrl(item.image_data) : PLACEHOLDER_WATCH_IMAGE}
                                            alt={item.model || "Item"}
                                            className="cart-item-image"
                                        />
                                    </div>
                                    <div className="cart-item-info">
                                        <h3 className="cart-item-title">{item.model}</h3>
                                        <p className="cart-item-price">Price: {item.price} TL</p>
                                        <p className="cart-item-quantity">Quantity: 1</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="cart-actions">
                            {!showPayment && (
                                <>
                                    <button
                                        className="proceed-payment-button"
                                        onClick={() => setShowPayment(true)}
                                    >
                                        Proceed to Payment
                                    </button>
                                    <button
                                        className="clear-cart-button"
                                        onClick={clearCart}
                                    >
                                        Clear Cart
                                    </button>
                                </>
                            )}
                        </div>
                    </>
                )}
                {showPayment && <MockPayment onSuccess={handlePaymentSuccess} />}
            </div>
        </div>
    );
};

export default ShoppingCartPage;
