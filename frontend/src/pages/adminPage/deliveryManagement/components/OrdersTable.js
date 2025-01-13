import React from 'react';
import './OrdersTable.css';

const OrdersTable = ({ orders, onStatusUpdate }) => {
    const handleDownloadInvoice = async (orderId) => {
        try {
            const response = await fetch(`http://localhost:8000/orders/${orderId}/invoice/pdf`, {
                method: 'GET',
                headers: {
                    'Accept': 'application/pdf'
                }
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error('Response status:', response.status);
                console.error('Response text:', errorText);
                throw new Error(`Failed to download invoice: ${response.status} ${response.statusText}`);
            }

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `invoice_${orderId}.pdf`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error) {
            console.error('Error downloading invoice:', error);
            alert(error.message || 'Failed to download invoice. Please try again.');
        }
    };

    return (
        <div className="table-container">
            <table className="orders-table">
                <thead>
                    <tr>
                        <th>Order ID</th>
                        <th>User ID</th>
                        <th>Address</th>
                        <th>Items</th>
                        <th>Total Price</th>
                        <th>Status</th>
                        <th>Created At</th>
                        <th>Updated At</th>
                        <th>Invoice</th>
                    </tr>
                </thead>
                <tbody>
                    {orders.map(order => (
                        <tr key={order.order_id}>
                            <td>{order.order_id}</td>
                            <td>{order.user_id}</td>
                            <td>{order.order_address}</td>
                            <td>
                                {order.items.map(item => (
                                    <div key={item.order_item_id} className="item-details">
                                        <span>Watch ID: {item.watch_id}</span>
                                        <span>Qty: {item.quantity}</span>
                                        <span>Price: ${item.price}</span>
                                    </div>
                                ))}
                            </td>
                            <td>${order.total_price}</td>
                            <td>
                                <select
                                    value={order.status}
                                    onChange={(e) => onStatusUpdate(order.order_id, e.target.value)}
                                    className={`status-select ${order.status}`}
                                >
                                    <option value="processing">Processing</option>
                                    <option value="in-transit">In Transit</option>
                                    <option value="delivered">Delivered</option>
                                </select>
                            </td>
                            <td>{new Date(order.created_at).toLocaleString()}</td>
                            <td>{new Date(order.updated_at).toLocaleString()}</td>
                            <td>
                                <button 
                                    onClick={() => handleDownloadInvoice(order.order_id)}
                                    className="download-invoice-btn"
                                >
                                    Download Invoice
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default OrdersTable; 