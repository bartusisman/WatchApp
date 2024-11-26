import React, { useState } from 'react';
import { useShoppingCart } from '../../context/ShoppingCartContext';
import './ShoppingCartPage.css';
import Header from '../../components/common/Header/Header';
import CartItem from './components/cartItem';
import MockPayment from '../MockPayment/mockPayment';

const ShoppingCartPage = () => {
    const { cart, clearCart } = useShoppingCart();
    const [showPayment, setShowPayment] = useState(false);

    const calculateTotal = () => {
        return cart.reduce((total, item) => total + (item.price * (item.quantity || 1)), 0);
    };

    const handlePaymentSuccess = () => {
        alert("Payment completed successfully!");
        clearCart();
        setShowPayment(false);
    };

    return (
        <div className="shopping-cart-page">
            <Header />
            <div className="shopping-cart-container">
                <div className="cart-content">
                    <h1>Shopping Cart</h1>
                    {cart.length === 0 ? (
                        <p className="empty-cart">Your cart is empty. Add some items!</p>
                    ) : (
                        <>
                            <div className="cart-items-list">
                                {cart.map((item) => (
                                    <CartItem key={item.watch_id} item={item} />
                                ))}
                            </div>
                            <div className="cart-summary">
                                <div className="cart-total">
                                    <span>Total:</span>
                                    <span>{calculateTotal().toLocaleString()} TL</span>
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
                            </div>
                        </>
                    )}
                    {showPayment && <MockPayment onSuccess={handlePaymentSuccess} />}
                </div>
            </div>
        </div>
    );
};

export default ShoppingCartPage;
