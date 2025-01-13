import React, { useState, useEffect } from 'react';
import { useShoppingCart } from '../../context/ShoppingCartContext';
import './ShoppingCartPage.css';
import Header from '../../components/common/Header/Header';
import CartItem from './components/cartItem';
import MockPayment from '../MockPayment/mockPayment';
import InvoicePage from '../InvoicePage/InvoicePage';
import { useNavigate } from 'react-router-dom';
import AddressForm from '../AddressForm/AddressForm';

const ShoppingCartPage = () => {
    const { cart, clearCart } = useShoppingCart();
    const [showPayment, setShowPayment] = useState(false);
    const [showInvoice, setShowInvoice] = useState(false);
    const [orderId, setOrderId] = useState(null);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [showAddress, setShowAddress] = useState(false);
    const [addressData, setAddressData] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem('token');
        const userStr = localStorage.getItem('user');
        if (!token || !userStr) {
            setIsLoggedIn(false);
            return;
        }

        try {
            const user = JSON.parse(userStr);
            setIsLoggedIn(!!user?.user_id && !!token);
        } catch (error) {
            console.error('Error parsing user data:', error);
            setIsLoggedIn(false);
        }
    }, []);

    const calculateTotal = () => {
        return cart.reduce((total, item) => total + (item.price * (item.quantity || 1)), 0);
    };

    const clearBasket = async (basketId) => {
        const token = localStorage.getItem('token');
        try {
            const response = await fetch(`http://localhost:8000/basket/${basketId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || 'Failed to clear basket');
            }
            
            console.log('Basket cleared successfully');
        } catch (error) {
            console.error('Error clearing basket:', error.message);
            throw error;
        }
    };

    const handlePaymentSuccess = async () => {
        if (!isLoggedIn) {
            alert('Please log in to complete your purchase');
            navigate('/login');
            return;
        }

        if (!addressData) {
            alert('Please provide shipping address');
            setShowAddress(true);
            return;
        }

        setIsProcessing(true);
        
        try {
            const userStr = localStorage.getItem('user');
            const token = localStorage.getItem('token');

            if (!userStr || !token) {
                throw new Error('User data not found');
            }

            const user = JSON.parse(userStr);
            if (!user.user_id) {
                throw new Error('User ID not found');
            }

            // Format the address string
            const formattedAddress = `${addressData.address}, ${addressData.city}, ${addressData.state} ${addressData.zipCode}`;

            // Step 1: Get user's basket
            const basketResponse = await fetch(`http://localhost:8000/basket/${user.user_id}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Cache-Control': 'no-cache, no-store, must-revalidate',
                    'Pragma': 'no-cache',
                    'Expires': '0'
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
                        'Authorization': `Bearer ${token}`,
                        'Cache-Control': 'no-cache, no-store, must-revalidate',
                        'Pragma': 'no-cache',
                        'Expires': '0'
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

            // Step 3: Create order with address
            const orderResponse = await fetch('http://localhost:8000/orders/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                    'Cache-Control': 'no-cache, no-store, must-revalidate',
                    'Pragma': 'no-cache',
                    'Expires': '0'
                },
                body: JSON.stringify({
                    basket_id: basketId,
                    order_address: formattedAddress
                })
            });

            if (!orderResponse.ok) {
                const error = await orderResponse.json();
                throw new Error(error.detail || 'Failed to create order');
            }

            const orderData = await orderResponse.json();

            // Step 4: Clear basket and update states
            try {
                await clearBasket(basketId);
                // Only proceed with state updates if basket clearing was successful
                setOrderId(orderData.order_id);
                setShowPayment(false);
                setShowInvoice(true);
                clearCart(); // Clear the frontend cart
                setIsProcessing(false);
            } catch (error) {
                console.error('Error clearing basket:', error);
                // Still show the invoice even if basket clearing failed
                setOrderId(orderData.order_id);
                setShowPayment(false);
                setShowInvoice(true);
                clearCart(); // Clear the frontend cart anyway
                setIsProcessing(false);
            }

        } catch (error) {
            setIsProcessing(false);
            alert(error.message);
            setShowPayment(false);
        }
    };

    const handleProceedToPayment = () => {
        if (isProcessing) return;

        if (!isLoggedIn) {
            alert('Please log in to proceed with payment');
            navigate('/login');
            return;
        }

        setShowAddress(true);
    };

    const handlePaymentCancel = () => {
        setShowPayment(false);
        setIsProcessing(false);
    };

    const handleCloseInvoice = () => {
        setShowInvoice(false);
        navigate('/orders');
    };

    const handleAddressSubmit = async (formData) => {
        setAddressData(formData);
        setShowAddress(false);
        setShowPayment(true);
    };

    const handleAddressCancel = () => {
        setShowAddress(false);
        setIsProcessing(false);
    };

    return (
        <div className="shopping-cart-page">
            <Header />
            <div className="shopping-cart-container">
                <div className="cart-content">
                    {showInvoice ? (
                        <div className="invoice-modal">
                            <InvoicePage 
                                orderId={orderId} 
                                onClose={handleCloseInvoice}
                            />
                        </div>
                    ) : (
                        <>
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
                                            {!showPayment && !showInvoice && (
                                                <>
                                                    <button
                                                        className="proceed-payment-button"
                                                        onClick={handleProceedToPayment}
                                                        disabled={isProcessing}
                                                    >
                                                        <div className="button-content">
                                                            <span className="button-text">
                                                                {isProcessing ? 'Processing Payment' : 'Proceed to Payment'}
                                                            </span>
                                                            {isProcessing && <div className="loading-spinner" />}
                                                        </div>
                                                    </button>
                                                    <button
                                                        className="clear-cart-button"
                                                        onClick={clearCart}
                                                        disabled={isProcessing}
                                                    >
                                                        Clear Cart
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                    {showAddress && (
                                        <AddressForm
                                            onSubmit={handleAddressSubmit}
                                            onCancel={handleAddressCancel}
                                        />
                                    )}
                                    {showPayment && (
                                        <MockPayment
                                            onSuccess={handlePaymentSuccess}
                                            onCancel={handlePaymentCancel}
                                        />
                                    )}
                                    {showInvoice && (
                                        <InvoicePage
                                            orderId={orderId}
                                            onClose={handleCloseInvoice}
                                        />
                                    )}
                                </>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ShoppingCartPage;
