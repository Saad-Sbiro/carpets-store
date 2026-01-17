import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaStar } from 'react-icons/fa';
import './ReviewPage.css';

const ReviewPage = () => {
    const { token } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState('');
    const [productName, setProductName] = useState('');
    
    const [formData, setFormData] = useState({
        rating: 0,
        review_text: '',
        reviewer_name: ''
    });
    
    const [hoverRating, setHoverRating] = useState(0);

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (formData.rating === 0) {
            setError('Please select a rating');
            return;
        }
        
        setLoading(true);
        setError('');
        
        try {
            const response = await fetch('/api/submit-review.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    token,
                    ...formData
                })
            });
            
            const data = await response.json();
            
            if (data.success) {
                setProductName(data.product_name);
                setSubmitted(true);
            } else {
                setError(data.message || 'Failed to submit review');
            }
        } catch (err) {
            setError('Network error. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (submitted) {
        return (
            <div className="review-page">
                <div className="review-container">
                    <div className="success-message">
                        <div className="success-icon">✓</div>
                        <h1>Thank You!</h1>
                        <p>Your review for <strong>{productName}</strong> has been submitted successfully.</p>
                        <p className="text-muted">Your feedback helps other customers make informed decisions.</p>
                        <button 
                            className="btn btn-primary" 
                            onClick={() => navigate('/')}
                            style={{ marginTop: '20px' }}
                        >
                            Back to Home
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="review-page">
            <div className="review-container">
                <h1>Share Your Experience</h1>
                <p className="subtitle">Help others by reviewing your purchase</p>
                
                {error && (
                    <div className="alert alert-danger">
                        {error}
                    </div>
                )}
                
                <form onSubmit={handleSubmit} className="review-form">
                    <div className="form-group">
                        <label>Your Rating *</label>
                        <div className="star-rating">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <FaStar
                                    key={star}
                                    className={`star ${star <= (hoverRating || formData.rating) ? 'active' : ''}`}
                                    onClick={() => setFormData({ ...formData, rating: star })}
                                    onMouseEnter={() => setHoverRating(star)}
                                    onMouseLeave={() => setHoverRating(0)}
                                />
                            ))}
                        </div>
                    </div>
                    
                    <div className="form-group">
                        <label>Your Name (Optional)</label>
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Enter your name"
                            value={formData.reviewer_name}
                            onChange={(e) => setFormData({ ...formData, reviewer_name: e.target.value })}
                        />
                        <small className="text-muted">Leave blank to post anonymously</small>
                    </div>
                    
                    <div className="form-group">
                        <label>Your Review (Optional)</label>
                        <textarea
                            className="form-control"
                            rows="5"
                            placeholder="Tell us about your experience with this carpet..."
                            value={formData.review_text}
                            onChange={(e) => setFormData({ ...formData, review_text: e.target.value })}
                        />
                    </div>
                    
                    <button 
                        type="submit" 
                        className="btn btn-primary btn-submit"
                        disabled={loading}
                    >
                        {loading ? 'Submitting...' : 'Submit Review'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ReviewPage;
