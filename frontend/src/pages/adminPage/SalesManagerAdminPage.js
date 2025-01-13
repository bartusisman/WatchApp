import React from "react";
import { useNavigate } from "react-router-dom";
import "./SalesManagerAdminPage.css";
import Header from "../../components/common/Header/Header";



function SalesManagerAdminPage() {
    const navigate = useNavigate();

    return (
        <>
            <Header />
            <div className="sales-manager-container">
                <h1>Sales Manager Admin Panel</h1>
                <div className="admin-categories">
                    <div className="category">
                        <img src="/images/sales_admin/pricing.png" alt="Pricing Management" />
                        <h2>Pricing Management</h2>
                        <button
                            className="admin-button"
                            onClick={() => navigate("/sales/pricing")}
                        >
                            Set Product Prices
                        </button>
                        <button
                            className="admin-button"
                            onClick={() => navigate("/sales/discounts")}
                        >
                            Manage Discounts
                        </button>
                    </div>
                    <div className="category">
                        <img src="/images/sales_admin/invoice.png" alt="Invoice Management" />
                        <h2>Invoice Management</h2>
                        <button
                            className="admin-button"
                            onClick={() => navigate("/sales/invoices")}
                        >
                            View & Manage Invoices
                        </button>
                    </div>
                    <div className="category">
                        <img src="/images/sales_admin/profit.png" alt="Revenue Analysis" />
                        <h2>Revenue & Profit Analysis</h2>
                        <button
                            className="admin-button"
                            onClick={() => navigate("/sales/revenue")}
                        >
                            View Revenue/Profit Chart
                        </button>
                    </div>
                    <div className="category">
  <img src="/images/sales_admin/refund.png" alt="Refund Management" />
  <h2>Refund Management</h2>
  <button
    className="admin-button"
    onClick={() => navigate("/sales/refunds")}
  >
    Manage Refunds
  </button>
</div>
                </div>
            </div>
        </>
    );
}

export default SalesManagerAdminPage;
