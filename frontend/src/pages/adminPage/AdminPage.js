import React from "react";
import { useNavigate } from "react-router-dom";
import "./AdminPage.css";
import Header from "../../components/common/Header/Header";

const AdminPage = () => {
    const navigate = useNavigate();

    return (
        <div className="admin-page">
            <Header />
            <div className="admin-content">
                <div className="admin-container">
                    <div className="admin-inner-content">
                        <h1 className="admin-title">Product Manager Admin Panel</h1>

                        <div className="admin-sections">
                            {/* Product Management */}
                            <div className="admin-card">
                                <h2>Product & Category Management</h2>
                                <img
                                    src="/images/adminPage/watch.jpg"
                                    alt="Product Management"
                                    className="admin-image"
                                />
                                <button 
                                    className="admin-button" 
                                    onClick={() => navigate("/admin/products")} 
                                >
                                    Manage Products
                                </button>
                                <button className="admin-button">
                                    Manage Categories
                                </button>
                            </div>

                            {/* Stock Management */}
                            <div className="admin-card">
                                <h2>Stock Management</h2>
                                <img
                                    src="/images/adminPage/stock.jpg"
                                    alt="Stock Management"
                                    className="admin-image"
                                />
                                <button 
                                    className="admin-button"
                                    onClick={() => navigate("/admin/stock")}
                                >
                                    Manage Stock
                                </button>
                            </div>

                            {/* Delivery Management */}
                            <div className="admin-card">
                                <h2>Delivery Management</h2>
                                <img
                                    src="/images/adminPage/delivery.jpg"
                                    alt="Delivery Management"
                                    className="admin-image"
                                />
                                <button 
                                    className="admin-button"
                                    onClick={() => navigate("/admin/deliveries")}
                                >
                                    View Delivery List
                                </button>
                                <button 
                                    className="admin-button"
                                    onClick={() => navigate("/admin/delivered")}
                                >
                                    Delivered Products
                                </button>
                            </div>

                            {/* Comments Approval */}
                            <div className="admin-card">
                                <h2>Comments Approval</h2>
                                <img
                                    src="/images/adminPage/approve.jpg"
                                    alt="Comments Approval"
                                    className="admin-image"
                                />
                                <button
                                    className="admin-button"
                                    onClick={() => navigate("/admin/reviews")}
                                >
                                    Manage Reviews
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminPage;
