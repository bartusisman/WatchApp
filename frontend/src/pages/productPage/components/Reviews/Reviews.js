import React, { useState, useEffect, useCallback } from "react";
import PropTypes from "prop-types";
import "./Reviews.css";

const Reviews = ({ watchId }) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newReview, setNewReview] = useState({ rating: 0, comment: "" });
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState(null);
  const [hasUserReviewed, setHasUserReviewed] = useState(false);
  const [hasPurchased, setHasPurchased] = useState(false);

  const token = localStorage.getItem("token");
  const isLoggedIn = Boolean(token);
  const loggedInUserId = localStorage.getItem("user_id");

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`http://localhost:8000/reviews/watch/${watchId}`);
      if (!response.ok) throw new Error("Failed to fetch reviews");

      const data = await response.json();
      setReviews(data);
    } catch (err) {
      setError("Failed to load reviews. Please try again later.");
      console.error("Error fetching reviews:", err);
    } finally {
      setLoading(false);
    }
  }, [watchId]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  useEffect(() => {
    if (isLoggedIn && reviews.length > 0) {
      const userReview = reviews.find(
        review => review.reviewer_id === parseInt(loggedInUserId)
      );
      setHasUserReviewed(Boolean(userReview));
    }
  }, [reviews, loggedInUserId, isLoggedIn]);

  const checkPurchaseStatus = useCallback(async () => {
    if (!isLoggedIn) return;
    
    try {
      const response = await fetch(
        `http://localhost:8000/reviews/watch/${watchId}/check-purchase`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0'
          },
        }
      );
      
      if (!response.ok) throw new Error("Failed to verify purchase status");
      const hasPurchased = await response.json();
      setHasPurchased(hasPurchased);
    } catch (err) {
      console.error("Error checking purchase status:", err);
      setHasPurchased(false);
    }
  }, [watchId, isLoggedIn, token]);

  useEffect(() => {
    const checkAndRefresh = async () => {
        await checkPurchaseStatus();
        await fetchReviews();
    };

    checkAndRefresh();

    // Add visibility change listener
    const handleVisibilityChange = () => {
        if (document.visibilityState === 'visible') {
            checkAndRefresh();
        }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [checkPurchaseStatus, fetchReviews]);

  const handleAddReview = async () => {
    if (!isLoggedIn) {
      alert("Please log in to add a review.");
      return;
    }

    if (!hasPurchased) {
      alert("You need to purchase this watch before leaving a review.");
      return;
    }

    if (hasUserReviewed) {
      alert("You have already submitted a review for this watch.");
      return;
    }

    if (newReview.rating === 0) {
      alert("Please select a rating before submitting.");
      return;
    }

    try {
      const response = await fetch("http://localhost:8000/reviews/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          rating: newReview.rating,
          comment: newReview.comment,
          watch_id: parseInt(watchId, 10),
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to add review");
      }

      const addedReview = await response.json();
      
      // Update reviews state by adding the new review while preserving existing ones
      setReviews(prevReviews => [...prevReviews, addedReview]);
      
      // Reset form
      setNewReview({ rating: 0, comment: "" });
      setShowForm(false);
      setHasUserReviewed(true);
    } catch (err) {
      setError("Failed to add review. Please try again.");
      console.error("Error adding review:", err);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!isLoggedIn) {
      alert("Please log in to delete a review.");
      return;
    }

    const confirmDelete = window.confirm("Are you sure you want to delete this review?");
    if (!confirmDelete) return;

    try {
      const response = await fetch(`http://localhost:8000/reviews/${reviewId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 204) {
        setReviews(prevReviews => 
          prevReviews.filter(review => review.review_id !== reviewId)
        );
        setHasUserReviewed(false);
      } else {
        throw new Error("Failed to delete review");
      }
    } catch (err) {
      setError("Failed to delete review. Please try again.");
      console.error("Error deleting review:", err);
    }
  };

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, index) => (
      <span 
        key={index} 
        className={`star ${index < rating ? "filled" : ""}`}
        aria-label={`${index < rating ? "filled" : "empty"} star`}
      >
        ★
      </span>
    ));
  };

  const renderStarRatingInput = () => {
    return Array.from({ length: 5 }, (_, index) => (
      <span
        key={index}
        className={`star-input ${index < newReview.rating ? "filled" : ""}`}
        onClick={() => setNewReview(prev => ({ ...prev, rating: index + 1 }))}
        role="button"
        aria-label={`Rate ${index + 1} stars`}
      >
        ★
      </span>
    ));
  };

  return (
    <div className="reviews-container">
      <h3 className="reviews-title">Customer Reviews</h3>

      {loading ? (
        <p>Loading reviews...</p>
      ) : error ? (
        <p className="error-message">{error}</p>
      ) : reviews.length === 0 ? (
        <p>No reviews yet. Be the first to review!</p>
      ) : (
        <div className="reviews-list">
          {reviews.map((review) => (
            <div key={review.review_id} className="review">
              <div className="review-header">
                <strong>{review.reviewer_username || "Anonymous"}</strong>
                <span className="review-date">
                  {new Date(review.created_at).toLocaleDateString()}
                </span>
              </div>
              <div className="star-rating-container">
                {renderStars(review.rating)}
                </div>
                  {review.status === "confirmed" && (
                    <p className="review-comment">{review.comment}</p>
                  )}
              {isLoggedIn && review.reviewer_id === parseInt(loggedInUserId) && (
                <div className="review-actions">
                  <button
                    className="delete-button"
                    onClick={() => handleDeleteReview(review.review_id)}
                  >
                    Delete Review
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {isLoggedIn && (
        <div className="add-review-section">
          {hasUserReviewed ? (
            <p className="review-notice">You have already submitted a review for this watch.</p>
          ) : !hasPurchased ? (
            <p className="review-notice warning">
              You need to purchase this watch before leaving a review.
            </p>
          ) : (
            <>
              <h4 className="add-review-title">
                Add a Review{" "}
                <button
                  className="toggle-form-button"
                  onClick={() => setShowForm(prev => !prev)}
                  aria-expanded={showForm}
                >
                  {showForm ? "−" : "+"}
                </button>
              </h4>
              {showForm && (
                <div className="review-form">
                  <div className="rating-field">
                    <label>Rating:</label>
                    <div className="star-rating-input">
                      {renderStarRatingInput()}
                    </div>
                  </div>
                  <div className="comment-field">
                    <label htmlFor="review-comment">Comment:</label>
                    <textarea
                      id="review-comment"
                      value={newReview.comment}
                      onChange={(e) => setNewReview(prev => ({
                        ...prev,
                        comment: e.target.value
                      }))}
                      placeholder="Write your review here..."
                      className="review-textarea"
                    />
                  </div>
                  <button 
                    className="submit-review-button"
                    onClick={handleAddReview}
                    disabled={newReview.rating === 0}
                  >
                    Submit Review
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};

Reviews.propTypes = {
  watchId: PropTypes.string.isRequired,
};

export default Reviews;