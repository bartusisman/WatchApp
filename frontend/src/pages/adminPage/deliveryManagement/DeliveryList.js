import React, { useState, useEffect, useCallback } from 'react';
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

    const fetchOrders = useCallback(async () => {
        try {
            const token = localStorage.getItem('token');
            setLoading(true);
            
            let allOrders = [];
            
            // Check IDs from 1 to 150
            for (let id = 1; id <= 150; id++) {
                try {
                    console.log(`Fetching order ${id}...`);
                    const response = await fetch(`http://localhost:8000/orders/${id}`, {
                        headers: {
                            'Authorization': `Bearer ${token}`,
                            'Content-Type': 'application/json'
                        }
                    });

                    if (response.ok) {
                        const orderData = await response.json();
                        // Format the order data to match the table structure
                        const formattedOrder = {
                            order_id: orderData.order_id,
                            user_id: orderData.user_id,
                            total_price: orderData.total_price,
                            status: orderData.status,
                            created_at: orderData.created_at,
                            updated_at: orderData.updated_at,
                            order_address: orderData.order_address,
                            items: orderData.items,
                            invoice_pdf: orderData.invoice_pdf
                        };
                        console.log(`Found order ${id}:`, formattedOrder);
                        
                        // Only add orders that match the status filter or if no filter is applied
                        if (!statusFilter || orderData.status === statusFilter) {
                            allOrders.push(formattedOrder);
                        }
                    }
                } catch (error) {
                    console.log(`No order found for ID ${id}`);
                    continue;
                }
            }

            console.log(`Total orders found: ${allOrders.length}`);
            console.log('Current status filter:', statusFilter);
            
            setOrders(allOrders);
            setError(null);
        } catch (err) {
            setError('Failed to load orders. Please try again later.');
            console.error('Error fetching orders:', err);
        } finally {
            setLoading(false);
        }
    }, [statusFilter]);

    useEffect(() => {
        const token = localStorage.getItem('token');
        const user = JSON.parse(localStorage.getItem('user'));
        if (!token || !user) {
            navigate('/login');
            return;
        }
        fetchOrders();
    }, [statusFilter, navigate, fetchOrders]);

    const handleStatusUpdate = async (orderId, newStatus) => {
        try {
            console.log(`Updating order ${orderId} to status: ${newStatus}`);
            const token = localStorage.getItem('token');
            
            // Validate status before making the request
            const validStatuses = ["processing", "in-transit", "delivered"];
            if (!validStatuses.includes(newStatus)) {
                throw new Error(`Invalid status: ${newStatus}. Valid statuses are: ${validStatuses.join(', ')}`);
            }

            const response = await fetch(`http://localhost:8000/api/orders/deliveries/${orderId}/status`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ status: newStatus })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || 'Failed to update order status');
            }

            console.log('Status update response:', data);

            // Update the local state immediately for better UX
            setOrders(prevOrders => 
                prevOrders.map(order => 
                    order.order_id === orderId 
                        ? { ...order, status: newStatus }
                        : order
                )
            );

            // Refresh orders to ensure sync with backend
            await fetchOrders();
        } catch (err) {
            console.error('Error updating order status:', err);
            setError(`Failed to update order status: ${err.message}`);
            // Clear error after 5 seconds
            setTimeout(() => setError(null), 5000);
        }
    };

    return (
        <div className="page-container">
            <Header />
            <div className="scrollable-container">
                <div className="delivery-content">
                    <div className="filter-section">
                        <select 
                            value={statusFilter} 
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="status-filter"
                        >
                            <option value="">All Orders</option>
                            <option value="processing">Processing</option>
                            <option value="in-transit">In Transit</option>
                            <option value="delivered">Delivered</option>
                        </select>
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
                        <div className="orders-container">
                            <h1>Order Management</h1>
                            <OrdersTable 
                                orders={orders}
                                onStatusUpdate={handleStatusUpdate}
                            />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DeliveryList; 