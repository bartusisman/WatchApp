import React from "react";
import Header from "../../components/common/Header/Header";
import "./AdminPage.css";

const AdminPage = () => {
    return (
        <div className="admin-page-container">
            <Header />
            <div className="admin-content">
                <h1 className="admin-title">Product Manager Admin Panel</h1>
                <div className="admin-sections">
                    <div className="admin-card">
                        <h2>Product & Category Management</h2>
                        <button className="admin-button">Manage Products</button>
                        <button className="admin-button">Manage Categories</button>
                    </div>

                    <div className="admin-card">
                        <h2>Stock Management</h2>
                        <button className="admin-button">Manage Stock</button>
                    </div>

                    <div className="admin-card">
                        <h2>Delivery Management</h2>
                        <button className="admin-button">View Delivery List</button>
                        <button className="admin-button">View Invoices</button>
                        <button className="admin-button">Delivered Products</button>
                        <button className="admin-button">Addresses</button>
                    </div>

                    <div className="admin-card">
                        <h2>Comments Approval</h2>
                        <button className="admin-button">Manage Reviews</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminPage;
