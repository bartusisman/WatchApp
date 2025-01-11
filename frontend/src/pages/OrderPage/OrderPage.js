import React, { useEffect, useState } from "react";
import Header from "../../components/common/Header/Header";
import "./OrderPage.css";
import LoadingSpinner from '../../components/common/LoadingSpinner/LoadingSpinner';
import InvoicePage from '../InvoicePage/InvoicePage';
import OrderTimeline from './components/orderTimeLine/OrderTimeLine';

const OrderPage = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedInvoiceId, setSelectedInvoiceId] = useState(null);

    useEffect(() => {
        const userId = localStorage.getItem("user_id");
        if (!userId) {
            setError("User is not logged in.");
            setLoading(false);
            return;
        }

        const fetchOrders = async () => {
            try {
                const response = await fetch(`/orders/user/${userId}`);
                if (!response.ok) {
                    throw new Error("Failed to fetch orders");
                }
                const data = await response.json();

                const ordersWithDetails = await Promise.all(
                    data.map(async (order) => {
                        const itemsWithDetails = await Promise.all(
                            order.items.map(async (item) => {
                                const watchResponse = await fetch(`/watches/${item.watch_id}`);
                                if (!watchResponse.ok) {
                                    throw new Error("Failed to fetch watch details");
                                }
                                const watchData = await watchResponse.json();
                                return { ...item, watchDetails: watchData };
                            })
                        );
                        return { ...order, items: itemsWithDetails };
                    })
                );

                setOrders(ordersWithDetails);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, []);

    const handleToggleInvoice = (orderId) => {
        setSelectedInvoiceId(selectedInvoiceId === orderId ? null : orderId);
    };

    const handleCancelOrder = async (orderId) => {
        const token = localStorage.getItem("token"); // Retrieve the token from localStorage
    
        try {
            const response = await fetch(`http://localhost:8000/orders/cancel/${orderId}`, {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            });
    
            if (!response.ok) {
                throw new Error("Failed to cancel order");
            }
    
            setOrders((prevOrders) =>
                prevOrders.map((order) =>
                    order.order_id === orderId
                        ? { ...order, status: "cancelled" }
                        : order
                )
            );
        } catch (error) {
            alert(`Failed to cancel order: ${error.message}`);
        }
    };
    

    if (loading) {
        return (
            <div className="main-container">
                <Header />
                <LoadingSpinner />
            </div>
        );
    }

    if (error) {
        return (
            <div className="main-container">
                <Header />
                <div className="scrollable-container">
                    <div className="content-wrapper">
                        <div className="error">{error}</div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="main-container">
            <Header />
            <div className="scrollable-container">
                <div className="content-wrapper">
                    <div className="order-container">
                        <h1>My Orders</h1>
                        {orders.length === 0 ? (
                            <p className="empty-orders">No orders found. Place an order!</p>
                        ) : (
                            orders.map((order) => (
                                <div key={order.order_id} className="order-card">
                                    <div className="order-header">
                                        <span>Order #{order.order_id}</span>
                                        <span className="order-date">
                                            {new Date(order.created_at.split('.')[0]).toLocaleString()}
                                        </span>
                                    </div>
                                    
                                    <OrderTimeline status={order.status} />
                                    
                                    <div className="order-info">
                                        <p className="order-total">
                                            Total Price: <span>{order.total_price.toLocaleString()} TL</span>
                                        </p>
                                    </div>
                                    
                                    <div className="order-items">
                                        {order.items.map((item) => (
                                            <div key={item.order_item_id} className="order-item">
                                                <img
                                                    src={`data:image/jpeg;base64,${item.watchDetails.image_data}`}
                                                    alt={item.watchDetails.model}
                                                />
                                                <div className="order-item-details">
                                                    <p className="order-item-title">{item.watchDetails.model}</p>
                                                    <p>Price: {item.watchDetails.price.toLocaleString()} TL</p>
                                                    <p>Quantity: {item.quantity}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="order-actions">
                                        <button 
                                            className="invoice-toggle-button"
                                            onClick={() => handleToggleInvoice(order.order_id)}
                                        >
                                            {selectedInvoiceId === order.order_id ? 'Hide Invoice' : 'Show Invoice'}
                                        </button>
                                        {order.status === "processing" && (
                                            <button
                                                className="cancel-order-button"
                                                onClick={() => handleCancelOrder(order.order_id)}
                                            >
                                                Cancel Order
                                            </button>
                                        )}
                                    </div>
                                    {selectedInvoiceId === order.order_id && (
                                        <div className="invoice-modal">
                                            <InvoicePage 
                                                orderId={order.order_id} 
                                                onClose={() => setSelectedInvoiceId(null)}
                                            />
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OrderPage;
