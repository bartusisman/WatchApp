import React, { useState, useEffect } from "react";
import "./Reviews.css";

const Reviews = ({ watchId }) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userMap, setUserMap] = useState({}); // reviewer_id -> username eşleştirmesi
  const [newReview, setNewReview] = useState({ rating: "", comment: "" });
  const [showForm, setShowForm] = useState(false); // State to toggle review form visibility

  const isLoggedIn = localStorage.getItem("token"); // Kullanıcının giriş yapıp yapmadığını kontrol et
  const loggedInUsername = localStorage.getItem("username"); // Giriş yapan kullanıcının adını al

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const response = await fetch(`http://localhost:8000/reviews/watch/${watchId}`);
        if (!response.ok) {
          throw new Error("Failed to fetch reviews");
        }
        const data = await response.json();

        // Tüm reviewer_id'leri al
        const reviewerIds = [...new Set(data.map((review) => review.reviewer_id))];

        // reviewer_id'lerden username bilgisi al
        const userFetchPromises = reviewerIds.map(async (id) => {
          const userResponse = await fetch(`http://localhost:8000/users/${id}`);
          if (!userResponse.ok) {
            return { id, username: "Unknown Author" }; // Hata durumunda default username
          }
          const userData = await userResponse.json();
          return { id, username: userData.username };
        });

        // Promise'leri çözüp eşleştirme tablosu oluştur
        const userList = await Promise.all(userFetchPromises);
        const userMapping = {};
        userList.forEach((user) => {
          userMapping[user.id] = user.username;
        });

        setUserMap(userMapping); // Kullanıcı eşleştirmesini kaydet

        // Yorumları güncelle ve author bilgisini ekle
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

    try {
      const response = await fetch("http://localhost:8000/reviews/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          rating: parseInt(newReview.rating, 10),
          comment: newReview.comment,
          watch_id: parseInt(watchId, 10),
          reviewer_id: loggedInUsername, // Yorum yapan kullanıcı
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to add review");
      }

      const addedReview = await response.json();

      // Yeni yoruma kullanıcı adı ve diğer bilgileri ekle
      const reviewWithAuthor = {
        ...addedReview,
        author: loggedInUsername, // Giriş yapan kullanıcı adını ekle
      };

      setReviews((prevReviews) => [...prevReviews, reviewWithAuthor]);
      setNewReview({ rating: "", comment: "" }); // Formu temizle
      setShowForm(false); // Formu kapat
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
        // Silme işlemi başarılıysa, yorum listesini güncelle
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
      <span key={index} className={`star ${index < rating ? "filled" : ""}`}>
        ★
      </span>
    ));
  };

  return (
    <div className="reviews-container">
      <h3>Customer Reviews</h3>

      {/* Yorumları Göster */}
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
            <div className="review-stars">{renderStars(review.rating)}</div>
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

      {/* Yorum Ekleme Formu */}
      {isLoggedIn && (
        <div>
          <h4>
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
                <input
                  type="number"
                  min="1"
                  max="5"
                  value={newReview.rating}
                  onChange={(e) =>
                    setNewReview({ ...newReview, rating: e.target.value })
                  }
                />
              </label>
              <label>
                Comment:
                <textarea
                  value={newReview.comment}
                  onChange={(e) =>
                    setNewReview({ ...newReview, comment: e.target.value })
                  }
                ></textarea>
              </label>
              <button onClick={handleAddReview}>Submit Review</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Reviews;
