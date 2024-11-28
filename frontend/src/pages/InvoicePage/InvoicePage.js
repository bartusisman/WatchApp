import React, { useEffect, useState } from "react";
import "./InvoicePage.css";

const InvoicePage = ({ orderId, onClose }) => {
    const [invoiceData, setInvoiceData] = useState(null);

    useEffect(() => {
        const fetchInvoiceData = async () => {
            try {
                const token = localStorage.getItem('token');
                const response = await fetch(`http://localhost:8000/orders/${orderId}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (!response.ok) {
                    throw new Error('Failed to fetch invoice data');
                }

                const data = await response.json();

                const itemsWithModel = await Promise.all(
                    data.items.map(async (item) => {
                        const modelResponse = await fetch(
                            `http://localhost:8000/watches/getBrandAndModel/${item.watch_id}`
                        );
                        const modelInfo = await modelResponse.json();
                        return { ...item, model: modelInfo.model }; 
                    })
                );

              
                setInvoiceData({ ...data, items: itemsWithModel });
            } catch (error) {
                console.error(error.message);
            }
        };

        fetchInvoiceData();
    }, [orderId]);

    if (!invoiceData) {
        return <div>Loading invoice...</div>;
    }

    return (
        <div className="invoice-container">
            <h2>Invoice for Order #{invoiceData.order_id}</h2>
            <p><strong>Total Price:</strong> {invoiceData.total_price} TL</p>
            <p><strong>Status:</strong> {invoiceData.status}</p>
            <h3>Items:</h3>
            <ul>
                {invoiceData.items.map((item) => (
                    <li key={item.order_item_id}>
                        <p><strong>Watch ID:</strong> {item.watch_id}</p>
                        <p><strong>Model:</strong> {item.model}</p> {}
                        <p><strong>Quantity:</strong> {item.quantity}</p>
                        <p><strong>Price:</strong> {item.price} TL</p>
                    </li>
                ))}
            </ul>
            <button onClick={onClose}>Close Invoice</button>
        </div>
    );
};

export default InvoicePage;
