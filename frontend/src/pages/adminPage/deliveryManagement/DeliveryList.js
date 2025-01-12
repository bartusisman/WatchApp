import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../../components/common/Header/Header';
import OrdersTable from './components/OrdersTable';
import './DeliveryList.css';

const DeliveryList = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [statusFilter, setStatusFilter] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem('token');
        const user = JSON.parse(localStorage.getItem('user'));
        if (!token || !user) {
            navigate('/login');
            return;
        }
        fetchOrders();
    }, [statusFilter, navigate]);

    const fetchOrders = async () => {
        try {
            const token = localStorage.getItem('token');
            const user = JSON.parse(localStorage.getItem('user'));
            const response = await fetch(`http://localhost:8000/orders/user/${user.user_id}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch orders');
            }

            const data = await response.json();
            const filteredOrders = statusFilter 
                ? data.filter(order => order.status === statusFilter)
                : data;
            setOrders(filteredOrders);
            setError(null);
        } catch (err) {
            setError('Failed to load orders. Please try again later.');
            console.error('Error fetching orders:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleCancelOrder = async (orderId) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:8000/orders/cancel/${orderId}`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error('Failed to cancel order');
            }

            fetchOrders();
        } catch (err) {
            setError('Failed to cancel order. Please try again.');
            console.error('Error canceling order:', err);
        }
    };

    return (
        <div className="delivery-list-page">
            <Header />
            <div className="delivery-list-container">
                <div className="delivery-list-header">
                    <h1>Order Management</h1>
                    <div className="filter-section">
                        <select 
                            value={statusFilter} 
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="status-filter"
                        >
                            <option value="">All Orders</option>
                            <option value="processing">Processing</option>
                            <option value="canceled">Canceled</option>
                        </select>
                    </div>
                </div>

                {loading ? (
                    <div className="loading-container">
                        <div className="loading">Loading orders...</div>
                    </div>
                ) : error ? (
                    <div className="error-container">
                        <div className="error">{error}</div>
                    </div>
                ) : orders.length === 0 ? (
                    <div className="no-orders">
                        <p>No orders found</p>
                    </div>
                ) : (
                    <OrdersTable 
                        orders={orders}
                        onCancelOrder={handleCancelOrder}
                    />
                )}
            </div>
        </div>
    );
};

export default DeliveryList; 