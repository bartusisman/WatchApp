import React, { useState, useEffect } from 'react';
import { useShoppingCart } from '../../context/ShoppingCartContext';
import './ShoppingCartPage.css';
import Header from '../../components/common/Header/Header';
import CartItem from './components/cartItem';
import MockPayment from '../MockPayment/mockPayment';
import { useNavigate } from 'react-router-dom';

const ShoppingCartPage = () => {
    const { cart, clearCart } = useShoppingCart();
    const [showPayment, setShowPayment] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem('token');
        const userStr = localStorage.getItem('user');
        
        console.log('Auth Check on Mount:', {
            hasToken: !!token,
            hasUserStr: !!userStr,
            userStr: userStr
        });
        
        if (!token || !userStr) {
            console.log('Missing token or user string');
            setIsLoggedIn(false);
            return;
        }
        
        try {
            const user = JSON.parse(userStr);
            console.log('Parsed User Data:', {
                hasUserId: !!user?.user_id,
                userData: user
            });
            setIsLoggedIn(!!user?.user_id);
        } catch (error) {
            console.error('Error parsing user data:', error);
            setIsLoggedIn(false);
        }
    }, []);

    const calculateTotal = () => {
        return cart.reduce((total, item) => total + (item.price * (item.quantity || 1)), 0);
    };

    const handlePaymentSuccess = async () => {
        if (!isLoggedIn) {
            alert('Please log in to complete your purchase');
            navigate('/login');
            return;
        }

        try {
            const user = JSON.parse(localStorage.getItem('user'));
            const token = localStorage.getItem('token');

            // Step 1: Get user's basket
            const basketResponse = await fetch(`http://localhost:8000/basket/${user.user_id}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!basketResponse.ok) {
                throw new Error('Failed to fetch basket');
            }

            const basketData = await basketResponse.json();
            const basketId = basketData.basket_id;

            // Step 2: Add items to basket
            for (const item of cart) {
                const addItemResponse = await fetch(`http://localhost:8000/basket/${basketId}/add-item`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        watch_id: parseInt(item.watch_id),
                        quantity: item.quantity || 1
                    })
                });

                if (!addItemResponse.ok) {
                    const error = await addItemResponse.json();
                    throw new Error(error.detail || 'Failed to add item to basket');
                }
            }

            // Step 3: Create order
            const orderResponse = await fetch('http://localhost:8000/orders/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    basket_id: basketId
                })
            });

            if (!orderResponse.ok) {
                const error = await orderResponse.json();
                throw new Error(error.detail || 'Failed to create order');
            }

            const orderData = await orderResponse.json();
            alert(`Order created successfully! Order ID: ${orderData.order_id}`);
            clearCart();
            setShowPayment(false);

        } catch (error) {
            alert(error.message);
            setShowPayment(false);
        }
    };

    const handleProceedToPayment = () => {
        const token = localStorage.getItem('token');
        const userStr = localStorage.getItem('user');
        
        console.log('Proceed to Payment Check:', {
            isLoggedIn,
            hasToken: !!token,
            hasUserStr: !!userStr,
            userStr: userStr
        });

        if (!isLoggedIn) {
            console.log('User not logged in, redirecting to login');
            alert('Please log in to proceed with payment');
            navigate('/login');
            return;
        }
        setShowPayment(true);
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
                                                onClick={handleProceedToPayment}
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
                    {showPayment && (
                        <MockPayment 
                            onSuccess={handlePaymentSuccess}
                        />
                    )}
                </div>
            </div>
        </div>
    );
};

export default ShoppingCartPage;
