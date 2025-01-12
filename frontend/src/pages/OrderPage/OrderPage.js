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

    const fetchOrders = async () => {
        const userId = localStorage.getItem("user_id");
        if (!userId) {
            setError("User is not logged in.");
            setLoading(false);
            return;
        }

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

                    // Fetch refund status if the order is delivered
                    let refundStatus = null;
                    if (order.status === "delivered") {
                        refundStatus = await fetchRefundStatus(order.order_id);
                    }

                    return { ...order, items: itemsWithDetails, refundStatus };
                })
            );

            setOrders(ordersWithDetails);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const fetchRefundStatus = async (orderId) => {
        const token = localStorage.getItem("token");
        try {
            const response = await fetch(`http://localhost:8000/refund/status/${orderId}`, {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`,
                },
            });

            if (!response.ok) {
                throw new Error("Failed to fetch refund status");
            }

            const data = await response.json();
            return data.status; // Assume refund status is returned as 'pending', 'approved', etc.
        } catch (error) {
            console.error(`Failed to fetch refund status for order ${orderId}:`, error);
            return null;
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const handleToggleInvoice = (orderId) => {
        setSelectedInvoiceId(selectedInvoiceId === orderId ? null : orderId);
    };

    const handleCancelOrder = async (orderId) => {
        const token = localStorage.getItem("token");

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

            fetchOrders();
        } catch (error) {
            alert(`Failed to cancel order: ${error.message}`);
        }
    };

    const handleRefundRequest = async (orderId, watchId) => {
        const token = localStorage.getItem("token");

        try {
            const response = await fetch(`http://localhost:8000/refund`, {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ order_id: orderId, watch_id: watchId }),
            });

            if (!response.ok) {
                throw new Error("Failed to create refund request");
            }

            const responseData = await response.json();
            console.log("Refund Request Successful:", responseData);

            setOrders((prevOrders) =>
                prevOrders.map((order) =>
                    order.order_id === orderId
                        ? { ...order, refundStatus: "pending" }
                        : order
                )
            );
        } catch (error) {
            alert(`Failed to create refund request: ${error.message}`);
        }
    };

    const isWithin30Days = (dateString) => {
        const orderDate = new Date(dateString);
        const today = new Date();
        const differenceInDays = (today - orderDate) / (1000 * 60 * 60 * 24);
        return differenceInDays <= 30;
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
                                        {order.status === "delivered" && isWithin30Days(order.created_at) && !order.refundStatus && (
                                            <button
                                                className="refund-request-button"
                                                onClick={() => handleRefundRequest(order.order_id, order.items[0].watch_id)}
                                            >
                                                Request Refund
                                            </button>
                                        )}
                                        {order.refundStatus && (
                                            <p className="refund-status">
                                                Refund Status: {order.refundStatus}
                                            </p>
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
