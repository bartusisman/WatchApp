import React, { useState, useEffect, useCallback } from "react";
import "./ManageStock.css";
import Header from "../../components/common/Header/Header";
import { useNavigate } from "react-router-dom";

const ManageStock = () => {
    const [products, setProducts] = useState([]);
    const [pendingUpdates, setPendingUpdates] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isUpdating, setIsUpdating] = useState(false);
    const navigate = useNavigate();

    const token = localStorage.getItem("token");

    useEffect(() => {
        const storedToken = localStorage.getItem('token');
        
        if (!storedToken) {
            navigate('/login');
            return;
        }
    }, [navigate]);

    const fetchProducts = useCallback(async () => {
        try {
            // Add timestamp to prevent caching
            const response = await fetch(`http://localhost:8000/watches?t=${Date.now()}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                    'Cache-Control': 'no-cache, no-store, must-revalidate',
                    'Pragma': 'no-cache'
                },
            });

            if (!response.ok) {
                throw new Error("Failed to fetch watches");
            }

            const data = await response.json();
            setProducts(data);
            // Initialize pending updates with current stock values
            const updates = {};
            data.forEach(watch => {
                updates[watch.watch_id] = watch.stock;
            });
            setPendingUpdates(updates);
        } catch (err) {
            setError("Failed to load watches. Please try again later.");
            console.error("Error fetching watches:", err);
        } finally {
            setLoading(false);
        }
    }, [token]);

    // Initial fetch and refresh on focus
    useEffect(() => {
        fetchProducts();
        
        // Refresh data when window regains focus
        const handleFocus = () => {
            fetchProducts();
        };
        
        window.addEventListener('focus', handleFocus);
        return () => window.removeEventListener('focus', handleFocus);
    }, [fetchProducts]);

    const updateStock = async () => {
        setIsUpdating(true);
        try {
            const updates = Object.entries(pendingUpdates).map(([watchId, newStock]) => {
                return fetch(`http://localhost:8000/watches/${watchId}/update-stock?new_stock=${newStock}`, {
                    method: "PUT",
                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                });
            });

            const results = await Promise.all(updates);
            
            // Check if any of the updates failed
            const failedUpdates = results.filter(response => !response.ok);
            if (failedUpdates.length > 0) {
                throw new Error(`Failed to update ${failedUpdates.length} items`);
            }

            // Immediately fetch fresh data after successful update
            const response = await fetch(`http://localhost:8000/watches?t=${Date.now()}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                    'Cache-Control': 'no-cache, no-store, must-revalidate',
                    'Pragma': 'no-cache'
                },
            });

            if (!response.ok) {
                throw new Error("Failed to refresh watches");
            }

            const freshData = await response.json();
            setProducts(freshData);
            const newPendingUpdates = {};
            freshData.forEach(watch => {
                newPendingUpdates[watch.watch_id] = watch.stock;
            });
            setPendingUpdates(newPendingUpdates);
            
            showNotification("Stock updates applied successfully!", "success");
        } catch (err) {
            showNotification("Failed to update stocks. Please try again.", "error");
            console.error("Error updating stocks:", err);
        } finally {
            setIsUpdating(false);
        }
    };

    const handleQuantityChange = (watchId, newQuantity) => {
        if (newQuantity >= 0) {
            setPendingUpdates(prev => ({
                ...prev,
                [watchId]: newQuantity
            }));
        }
    };

    const showNotification = (message, type) => {
        const notification = document.createElement("div");
        notification.className = `stock-notification ${type}`;
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.classList.add("fade-out");
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    };

    const hasPendingChanges = () => {
        return products.some(watch => watch.stock !== pendingUpdates[watch.watch_id]);
    };

    return (
        <div className="stock-page">
            <Header />
            <div className="page-container">
                <div className="stock-content">
                    <div className="stock-management-container">
                        <div className="stock-inner-content">
                            <h1>Stock Management</h1>
                            {loading ? (
                                <p>Loading watches...</p>
                            ) : error ? (
                                <p className="error-message">{error}</p>
                            ) : (
                                <>
                                    <div className="stock-table-container">
                                        <table className="stock-table">
                                            <thead>
                                                <tr>
                                                    <th>Watch Model</th>
                                                    <th>Reference Number</th>
                                                    <th>Current Stock</th>
                                                    <th>Actions</th>
                                                    <th>Status</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {products.map((watch) => (
                                                    <tr key={watch.watch_id} className={
                                                        pendingUpdates[watch.watch_id] !== watch.stock ? "modified-row" : ""
                                                    }>
                                                        <td>{watch.model}</td>
                                                        <td>{watch.reference_number}</td>
                                                        <td>{pendingUpdates[watch.watch_id]}</td>
                                                        <td className="stock-actions">
                                                            <button
                                                                className="stock-button decrease"
                                                                onClick={() =>
                                                                    handleQuantityChange(
                                                                        watch.watch_id,
                                                                        pendingUpdates[watch.watch_id] - 1
                                                                    )
                                                                }
                                                            >
                                                                -
                                                            </button>
                                                            <button
                                                                className="stock-button increase"
                                                                onClick={() =>
                                                                    handleQuantityChange(
                                                                        watch.watch_id,
                                                                        pendingUpdates[watch.watch_id] + 1
                                                                    )
                                                                }
                                                            >
                                                                +
                                                            </button>
                                                        </td>
                                                        <td>
                                                            <span
                                                                className={`stock-status ${
                                                                    pendingUpdates[watch.watch_id] > 10
                                                                        ? "in-stock"
                                                                        : pendingUpdates[watch.watch_id] > 0
                                                                        ? "low-stock"
                                                                        : "out-of-stock"
                                                                }`}
                                                            >
                                                                {pendingUpdates[watch.watch_id] > 10
                                                                    ? "In Stock"
                                                                    : pendingUpdates[watch.watch_id] > 0
                                                                    ? "Low Stock"
                                                                    : "Out of Stock"}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                    <div className="update-actions">
                                        <button
                                            className={`update-button ${hasPendingChanges() ? 'has-changes' : ''}`}
                                            onClick={updateStock}
                                            disabled={isUpdating || !hasPendingChanges()}
                                        >
                                            {isUpdating ? "Updating Stocks..." : "Apply Stock Updates"}
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ManageStock; 