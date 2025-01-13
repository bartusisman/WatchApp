import React, { useEffect, useState } from "react";
import "./InvoiceManagementPage.css"; // Add styles as needed

const InvoiceManagementPage = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [startDate, setStartDate] = useState(""); // Start date input
  const [endDate, setEndDate] = useState(""); // End date input

  const fetchInvoices = async () => {
    if (!startDate || !endDate) {
      alert("Please provide both start and end dates.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        `http://localhost:8000/sales-manager/invoices?start_date=${startDate}&end_date=${endDate}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      if (!response.ok) {
        throw new Error("Failed to fetch invoices");
      }
      const data = await response.json();
      setInvoices(data);
    } catch (error) {
      console.error(error);
      alert("Failed to load invoices. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const downloadInvoicePdf = async (orderId) => {
    try {
      const response = await fetch(
        `http://localhost:8000/sales-manager/invoices/${orderId}/pdf`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      if (!response.ok) {
        throw new Error("Failed to download PDF");
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `invoice_${orderId}.pdf`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error(error);
      alert("Failed to download PDF.");
    }
  };

  return (
    <div className="invoice-management-page">
      <h1>Invoice Management</h1>
      <div className="date-inputs">
        <label>
          Start Date:
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </label>
        <label>
          End Date:
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </label>
        <button className="fetch-button" onClick={fetchInvoices}>
          Fetch Invoices
        </button>
      </div>
      {loading ? (
        <p>Loading invoices...</p>
      ) : invoices.length === 0 ? (
        <p>No invoices found for the given date range.</p>
      ) : (
        <table className="invoice-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>User ID</th>
              <th>Total Price</th>
              <th>Status</th>
              <th>Address</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((invoice) => (
              <tr key={invoice.order_id}>
                <td>{invoice.order_id}</td>
                <td>{invoice.user_id}</td>
                <td>{invoice.total_price.toLocaleString()}</td>
                <td>{invoice.status}</td>
                <td>{invoice.order_address || "İstanbul"}</td>
                <td>
                  <button
                    className="download-button"
                    onClick={() => downloadInvoicePdf(invoice.order_id)}
                  >
                    Download PDF
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default InvoiceManagementPage;
