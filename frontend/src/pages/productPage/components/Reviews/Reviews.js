import React, { useState, useEffect } from "react";
import "./Reviews.css";

const Reviews = ({ watchId }) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userMap, setUserMap] = useState({});
  const [newReview, setNewReview] = useState({ rating: 0, comment: "" });
  const [showForm, setShowForm] = useState(false);

  const isLoggedIn = localStorage.getItem("token");
  const loggedInUsername = localStorage.getItem("username");

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const response = await fetch(`http://localhost:8000/reviews/watch/${watchId}`);
        if (!response.ok) {
          throw new Error("Failed to fetch reviews");
        }
        const data = await response.json();

        const reviewerIds = [...new Set(data.map((review) => review.reviewer_id))];

        const userFetchPromises = reviewerIds.map(async (id) => {
          const userResponse = await fetch(`http://localhost:8000/users/${id}`);
          if (!userResponse.ok) {
            return { id, username: "Unknown Author" };
          }
          const userData = await userResponse.json();
          return { id, username: userData.username };
        });

        const userList = await Promise.all(userFetchPromises);
        const userMapping = {};
        userList.forEach((user) => {
          userMapping[user.id] = user.username;
        });

        setUserMap(userMapping);

        const reviewsWithAuthors = data.map((review) => ({
          ...review,
          author: userMapping[review.reviewer_id] || "Unknown Author",
        }));

        setReviews(reviewsWithAuthors);
      } catch (err) {
        console.error(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchReviews();
  }, [watchId]);

  const handleAddReview = async () => {
    if (!isLoggedIn) {
      alert("Please log in to add a review.");
      return;
    }

    if (newReview.rating === 0) {
      alert("Please select a rating.");
      return;
    }

    try {
      const response = await fetch("http://localhost:8000/reviews/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          rating: newReview.rating,
          comment: newReview.comment,
          watch_id: parseInt(watchId, 10),
          reviewer_id: loggedInUsername,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to add review");
      }

      const addedReview = await response.json();

      const reviewWithAuthor = {
        ...addedReview,
        author: loggedInUsername,
      };

      setReviews((prevReviews) => [...prevReviews, reviewWithAuthor]);
      setNewReview({ rating: 0, comment: "" });
      setShowForm(false);
    } catch (err) {
      console.error(err.message);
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
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      if (response.status === 204) {
        setReviews((prevReviews) =>
          prevReviews.filter((review) => review.review_id !== reviewId)
        );
      } else {
        throw new Error("Failed to delete review");
      }
    } catch (err) {
      console.error(err.message);
      alert("An error occurred while trying to delete the review.");
    }
  };

  const renderStars = (rating) => {
    const totalStars = 5;
    return Array.from({ length: totalStars }, (_, index) => (
      <span
        key={index}
        className={`star ${index < rating ? "filled" : ""}`}
      >
        ★
      </span>
    ));
  };

  const renderStarRatingInput = () => {
    const totalStars = 5;
    return Array.from({ length: totalStars }, (_, index) => (
      <span
        key={index}
        className={`star-input ${index < newReview.rating ? "filled" : ""}`}
        onClick={() => setNewReview((prev) => ({ ...prev, rating: index + 1 }))}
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
      ) : reviews.length === 0 ? (
        <p>No reviews yet. Be the first to review!</p>
      ) : (
        reviews.map((review) => (
          <div key={review.id} className="review">
            <div className="review-header">
              <strong>{review.author}</strong>
              <span className="review-date">
                {new Date(review.created_at).toLocaleString()}
              </span>
            </div>
            <div className="star-rating-container">
              {renderStars(review.rating)}
            </div>
            <p className="review-comment">"{review.comment}"</p>
            <div className="review-details">
              {isLoggedIn && review.author === loggedInUsername && (
                <button
                  className="delete-button"
                  onClick={() => handleDeleteReview(review.review_id)}
                >
                  Delete
                </button>
              )}
            </div>
          </div>
        ))
      )}

      {isLoggedIn && (
        <div className="add-review-section">
          <h4 className="add-review-title">
            Add a Review{" "}
            <span
              className="toggle-form-symbol"
              onClick={() => setShowForm((prev) => !prev)}
            >
              {showForm ? "-" : "+"}
            </span>
          </h4>
          {showForm && (
            <div className="review-form">
              <label>
                Rating:
                <div className="star-rating-container">
                  {renderStarRatingInput()}
                </div>
              </label>
              <label>
                Comment:
                <textarea
                  value={newReview.comment}
                  onChange={(e) =>
                    setNewReview({ ...newReview, comment: e.target.value })
                  }
                  placeholder="Write your review here..."
                  className="review-textarea"
                ></textarea>
              </label>
              <button 
                className="submit-review-button"
                onClick={handleAddReview}
              >
                Submit Review
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Reviews;
