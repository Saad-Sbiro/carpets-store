import React, { useState, useEffect } from 'react';
import { FaStar, FaStarHalfAlt, FaRegStar } from 'react-icons/fa';
import './ProductReviews.css';

const ProductReviews = ({ productId }) => {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [averageRating, setAverageRating] = useState(0);
    const [totalReviews, setTotalReviews] = useState(0);

    useEffect(() => {
        fetchReviews();
    }, [productId]);

    const fetchReviews = async () => {
        try {
            const response = await fetch(`/api/get-product-reviews.php?product_id=${productId}`);
            const data = await response.json();
            
            if (data.success) {
                setReviews(data.reviews);
                setAverageRating(data.average_rating);
                setTotalReviews(data.total_reviews);
            }
        } catch (error) {
            console.error('Failed to fetch reviews:', error);
        } finally {
            setLoading(false);
        }
    };

    const renderStars = (rating) => {
        const stars = [];
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;
        
        for (let i = 1; i <= 5; i++) {
            if (i <= fullStars) {
                stars.push(<FaStar key={i} className="star filled" />);
            } else if (i === fullStars + 1 && hasHalfStar) {
                stars.push(<FaStarHalfAlt key={i} className="star filled" />);
            } else {
                stars.push(<FaRegStar key={i} className="star" />);
            }
        }
        return stars;
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
    };

    if (loading) {
        return <div className="reviews-loading">Loading reviews...</div>;
    }

    if (totalReviews === 0) {
        return null; // Don't show section if no reviews
    }

    return (
        <div className="product-reviews-section">
            <div className="reviews-header">
                <h2>Customer Reviews</h2>
                <div className="reviews-summary">
                    <div className="average-rating">
                        <span className="rating-number">{averageRating.toFixed(1)}</span>
                        <div className="rating-stars">
                            {renderStars(averageRating)}
                        </div>
                        <span className="total-reviews">Based on {totalReviews} {totalReviews === 1 ? 'review' : 'reviews'}</span>
                    </div>
                </div>
            </div>

            <div className="reviews-list">
                {reviews.map((review) => (
                    <div key={review.review_id} className="review-card">
                        <div className="review-header">
                            <div className="review-rating">
                                {renderStars(review.rating)}
                            </div>
                            <div className="review-meta">
                                <span className="reviewer-name">
                                    {review.reviewer_name || 'Anonymous'}
                                </span>
                                {review.is_verified && (
                                    <span className="verified-badge">Verified Purchase</span>
                                )}
                                <span className="review-date">{formatDate(review.created_at)}</span>
                            </div>
                        </div>
                        {review.review_text && (
                            <p className="review-text">{review.review_text}</p>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ProductReviews;
