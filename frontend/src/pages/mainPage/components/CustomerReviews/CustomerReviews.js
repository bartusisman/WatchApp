import React, { useState, useEffect } from 'react';
import './CustomerReviews.css';

const dummyReviews = [
    {
        id: 1,
        name: "Taylor D.",
        rating: 5,
        review: "Exceptional service and authentic watches. The Rolex I purchased exceeded my expectations.",
        date: "2024-02-15",
        watchModel: "Rolex Submariner"
    },
    {
        id: 2,
        name: "Sarah M.",
        rating: 4,
        review: "Great selection of luxury watches. Shipping was fast and secure.",
        date: "2024-02-10",
        watchModel: "Cartier Tank"
    },
    {
        id: 3,
        name: "Michael R.",
        rating: 5,
        review: "The pre-owned watch I bought was in perfect condition. Very satisfied with my purchase.",
        date: "2024-02-05",
        watchModel: "Omega Speedmaster"
    }
];

function CustomerReviews() {
    const [currentReview, setCurrentReview] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentReview(prev => (prev + 1) % dummyReviews.length);
        }, 5000);
        return () => clearInterval(timer);
    }, []);

    const renderStars = (rating) => {
        return [...Array(5)].map((_, index) => (
            <span key={index} className={`star ${index < rating ? 'filled' : ''}`}>
                ★
            </span>
        ));
    };

    return (
        <section className="customer-reviews">
            <h2>What Our Customers Say</h2>
            <div className="reviews-carousel">
                {dummyReviews.map((review, index) => (
                    <div 
                        key={review.id}
                        className={`review-card ${index === currentReview ? 'active' : ''}`}
                    >
                        <div className="review-header">
                            <div className="rating">
                                {renderStars(review.rating)}
                            </div>
                            <p className="review-date">{review.date}</p>
                        </div>
                        <p className="review-text">{review.review}</p>
                        <div className="review-footer">
                            <p className="reviewer-name">{review.name}</p>
                            <p className="watch-model">{review.watchModel}</p>
                        </div>
                    </div>
                ))}
            </div>
            <div className="review-dots">
                {dummyReviews.map((_, index) => (
                    <button
                        key={index}
                        className={`dot ${index === currentReview ? 'active' : ''}`}
                        onClick={() => setCurrentReview(index)}
                    />
                ))}
            </div>
        </section>
    );
}

export default CustomerReviews; 