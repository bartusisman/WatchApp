import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Header from '../../../components/common/Header/Header';
import './DeliveryDetails.css';

const DeliveryDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
            return;
        }
        fetchOrderDetails();
    }, [id, navigate]);

    const fetchOrderDetails = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:8000/orders/${id}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch order details');
            }

            const data = await response.json();
            setOrder(data);
            setError(null);
        } catch (err) {
            setError('Failed to load order details. Please try again later.');
            console.error('Error fetching order details:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:8000/orders/cancel/${id}`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error('Failed to cancel order');
            }

            // Refresh the order details
            fetchOrderDetails();
        } catch (err) {
            setError('Failed to cancel order. Please try again.');
            console.error('Error canceling order:', err);
        }
    };

    if (loading) return <div className="loading">Loading order details...</div>;
    if (error) return <div className="error">{error}</div>;
    if (!order) return <div className="error">Order not found</div>;

    return (
        <div className="delivery-details-page">
            <Header />
            <div className="delivery-details-container">
                <div className="delivery-details-header">
                    <button className="back-button" onClick={() => navigate('/admin/deliveries')}>
                        ← Back to Orders
                    </button>
                    <h1>Order Details #{order.order_id}</h1>
                </div>

                <div className="delivery-details-content">
                    <div className="order-info-section">
                        <h2>Order Information</h2>
                        <div className="info-grid">
                            <div className="info-item">
                                <label>Order ID:</label>
                                <span>{order.order_id}</span>
                            </div>
                            <div className="info-item">
                                <label>User ID:</label>
                                <span>{order.user_id}</span>
                            </div>
                            <div className="info-item">
                                <label>Status:</label>
                                <span className={`status-badge ${order.status}`}>
                                    {order.status}
                                </span>
                            </div>
                            <div className="info-item">
                                <label>Created At:</label>
                                <span>{new Date(order.created_at).toLocaleString()}</span>
                            </div>
                        </div>
                    </div>

                    <div className="products-section">
                        <h2>Products</h2>
                        <table className="products-table">
                            <thead>
                                <tr>
                                    <th>Item ID</th>
                                    <th>Watch ID</th>
                                    <th>Quantity</th>
                                    <th>Price</th>
                                </tr>
                            </thead>
                            <tbody>
                                {order.items.map((item) => (
                                    <tr key={item.order_item_id}>
                                        <td>{item.order_item_id}</td>
                                        <td>{item.watch_id}</td>
                                        <td>{item.quantity}</td>
                                        <td>${item.price.toFixed(2)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <div className="total-price">
                            Total Price: ${order.total_price.toFixed(2)}
                        </div>
                    </div>

                    {order.status === 'processing' && (
                        <div className="actions-section">
                            <button onClick={handleCancel} className="cancel-btn">
                                Cancel Order
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DeliveryDetails; 