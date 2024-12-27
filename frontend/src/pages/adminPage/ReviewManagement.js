import React, { useEffect, useState } from "react";
import "./ReviewManagement.css"; 
import Header from "../../components/common/Header/Header";

const ReviewManagement = () => {
    const [pendingReviews, setPendingReviews] = useState([]);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);

    const token = localStorage.getItem("token");

    const fetchPendingReviews = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch("http://localhost:8000/reviews/pending", {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (!response.ok) {
                throw new Error("Failed to fetch pending reviews");
            }

            const data = await response.json();
            setPendingReviews(data);
        } catch (err) {
            console.error("Error fetching pending reviews:", err);
            setError("Failed to load pending reviews. Please try again later.");
        } finally {
            setLoading(false);
        }
    };

    
    const handleApprove = async (reviewId) => {
        try {
            const response = await fetch(`http://localhost:8000/reviews/${reviewId}/status?status_update=confirmed`, {
                method: "PUT",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (!response.ok) {
                throw new Error("Failed to approve review");
            }

            alert("Review approved successfully!");
            fetchPendingReviews();
        } catch (err) {
            console.error("Error approving review:", err);
            alert("Failed to approve review. Please try again.");
        }
    };

   
    const handleDisapprove = async (reviewId) => {
        try {
            const response = await fetch(`http://localhost:8000/reviews/${reviewId}/status?status_update=rejected`, {
                method: "PUT",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (!response.ok) {
                throw new Error("Failed to disapprove review");
            }

            alert("Review disapproved successfully!");
            fetchPendingReviews();
        } catch (err) {
            console.error("Error disapproving review:", err);
            alert("Failed to disapprove review. Please try again.");
        }
    };

    useEffect(() => {
        fetchPendingReviews();
    }, []);

    return (
        <>
            <Header />
            <div className="review-management-container">
                <h1>Manage Pending Reviews</h1>
                {loading ? (
                    <p>Loading pending reviews...</p>
                ) : error ? (
                    <p className="error-message">{error}</p>
                ) : pendingReviews.length === 0 ? (
                    <p>No pending reviews to display.</p>
                ) : (
                    <table className="reviews-table">
                        <thead>
                            <tr>
                                <th>Username</th>
                                <th>Rating</th>
                                <th>Comment</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {pendingReviews.map((review) => (
                                <tr key={review.review_id}>
                                    <td>{review.reviewer_username}</td>
                                    <td>{review.rating} / 5</td>
                                    <td>{review.comment || "Pending approval"}</td>
                                    <td>
                                        <button
                                            className="approve-button"
                                            onClick={() => handleApprove(review.review_id)}
                                        >
                                            Approve
                                        </button>
                                        <button
                                            className="disapprove-button"
                                            onClick={() => handleDisapprove(review.review_id)}
                                        >
                                            Disapprove
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </>
    );
};

export default ReviewManagement;
