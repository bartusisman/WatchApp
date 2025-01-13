import React from 'react';
import { useNavigate } from 'react-router-dom';
import './OrdersTable.css';

const OrdersTable = ({ orders, onCancelOrder }) => {
    const navigate = useNavigate();

    return (
        <div className="orders-table-wrapper">
            <div className="orders-table-container">
                <table className="orders-table">
                    <thead>
                        <tr>
                            <th>Order ID</th>
                            <th>Customer</th>
                            <th>Total Price</th>
                            <th>Status</th>
                            <th>Created At</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.map((order) => (
                            <tr key={order.order_id}>
                                <td>#{order.order_id}</td>
                                <td>
                                    <div className="customer-info">
                                        <span className="customer-id">ID: {order.user_id}</span>
                                    </div>
                                </td>
                                <td className="price-column">${order.total_price.toFixed(2)}</td>
                                <td>
                                    <span className={`status-badge ${order.status}`}>
                                        {order.status}
                                    </span>
                                </td>
                                <td className="date-column">
                                    {new Date(order.created_at).toLocaleString()}
                                </td>
                                <td className="actions-column">
                                    <div className="action-buttons">
                                        <button
                                            onClick={() => navigate(`/admin/deliveries/${order.order_id}`)}
                                            className="invoice-btn"
                                            title="View Invoice"
                                        >
                                            <i className="fas fa-file-invoice"></i>
                                            Invoice
                                        </button>
                                        {order.status === 'processing' && (
                                            <button
                                                onClick={() => onCancelOrder(order.order_id)}
                                                className="cancel-btn"
                                                title="Cancel Order"
                                            >
                                                <i className="fas fa-times"></i>
                                                Cancel
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default OrdersTable; 