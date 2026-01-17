import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { cartAPI, wishlistAPI, pagesAPI } from '../api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useNotification } from '../context/NotificationContext';
import Stack from '../components/Stack';
import ProductReviews from '../components/ProductReviews';
import './ProductDetailPage.css';

const ProductDetailPage = () => {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const { success, error: showError } = useNotification();
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeImage, setActiveImage] = useState(null);
  const [activeTab, setActiveTab] = useState('description');
  const [isWishlisted, setIsWishlisted] = useState(false);

  useEffect(() => {
    fetchProductDetails();
  }, [id]);

  const fetchProductDetails = async () => {
    setLoading(true);
    setError(null);
    try {
      console.log('Fetching', `/get-product.php?id=${id}`);
      const response = await fetch(`/get-product.php?id=${id}`);
      
      if (!response.ok) {
        throw new Error('Product not found');
      }
      
      const data = await response.json();
      
      if (data.error) {
        setError(data.error);
      } else {
        setProduct(data);
        setActiveImage(data.images?.[0]?.image_url);
      }
      
    } catch (err) {
      setError('Failed to load product details');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    const result = await addToCart(product.product_id, 1);
    if (result.success) {
      success('Added to cart successfully!');
    } else {
      showError(result.message || 'Failed to add to cart');
    }
  };

  const handleWishlist = async () => {
    if (!isAuthenticated) {
        showError('Please login to use wishlist');
        return;
    }
    try {
        await wishlistAPI.toggle(product.product_id);
        setIsWishlisted(!isWishlisted);
        success(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist');
    } catch (err) {
        showError('Wishlist action failed');
    }
  };

  // Helper for image path
  const getImagePath = (path) => {
    if (!path) return '';
    return path.startsWith('http') ? path : `/${path.replace(/^\//, '')}`;
  };

  if (loading) return <div className="loading">Loading details...</div>;
  if (error || !product) return <div className="container error-box">{error || 'Product not found'}</div>;

  return (
    <div className="product-detail-page">
        {/* Breadcrumb */}
        <div className="breadcrumb-nav">
            <div className="container">
                <nav className="breadcrumb">
                    <Link to="/">Home</Link>
                    <i className="fas fa-chevron-right"></i>
                    <Link to="/products">Products</Link>
                    <i className="fas fa-chevron-right"></i>
                    <Link to={`/products?category=${product.category_slug || ''}`}>{product.category_name}</Link>
                    <i className="fas fa-chevron-right"></i>
                    <span>{product.product_name}</span>
                </nav>
            </div>
        </div>

        <div className="container">
            <div className="product-main">
                {/* Left Column - Images */}
                <div className="product-gallery">
                    <div className="main-image" style={{ width: '90%', height: '550px', position: 'relative', margin: '0 auto' }}>
                        <span className="product-badges-detail">
                            {product.sale_price && (
                                <span className="discount-badge">
                                    -{Math.round(((product.price - product.sale_price) / product.price) * 100)}%
                                </span>
                            )}
                        </span>
                        <Stack
                            randomRotation={false}
                            sensitivity={120}
                            sendToBackOnClick={false}
                            pauseOnHover={true}
                            autoplay={true}
                            autoplayDelay={5000}
                            cards={product.images && product.images.length > 0 ? product.images.map((img, i) => (
                                <img 
                                    key={i} 
                                    src={getImagePath(img.image_url)} 
                                    alt={`${product.product_name} - View ${i + 1}`} 
                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                                />
                            )) : []}
                        />
                    </div>
                </div>

                {/* Right Column - Info */}
                <div className="product-info">
                    <h1>{product.product_name}</h1>
                    <div className="product-meta">
                        <div className="product-rating">
                            <i className="fas fa-star text-warning"></i>
                            <i className="fas fa-star text-warning"></i>
                            <i className="fas fa-star text-warning"></i>
                            <i className="fas fa-star text-warning"></i>
                            <i className="fas fa-star-half-alt text-warning"></i>
                            <span className="rating-count">({product.reviews?.length || 0} reviews)</span>
                        </div>
                        <div className="product-sku">SKU: {product.product_id.toString().padStart(6, '0')}</div>
                    </div>

                    <div className="product-price-section">
                        {product.sale_price ? (
                            <>
                                <div className="price-main">{parseFloat(product.sale_price).toFixed(2)} MAD</div>
                                <div className="price-compare">
                                    <span className="price-original-detail">{parseFloat(product.price).toFixed(2)} MAD</span>
                                    <span className="discount-badge">Save {Math.round(product.price - product.sale_price)} MAD</span>
                                </div>
                            </>
                        ) : (
                            <div className="price-main">{parseFloat(product.price).toFixed(2)} MAD</div>
                        )}
                    </div>

                    <div className="product-description">
                        <p>{product.description}</p>
                    </div>

                    <div className="product-specs">
                        <div className="spec-item">
                            <span className="spec-label">Material</span>
                            <span className="spec-value">{product.material || 'N/A'}</span>
                        </div>
                        <div className="spec-item">
                            <span className="spec-label">Dimensions</span>
                            <span className="spec-value">{product.dimensions || 'N/A'}</span>
                        </div>
                        <div className="spec-item">
                            <span className="spec-label">Origin</span>
                            <span className="spec-value">{product.origin || 'Morocco'}</span>
                        </div>
                        <div className="spec-item">
                            <span className="spec-label">Category</span>
                            <span className="spec-value">{product.category_name}</span>
                        </div>
                    </div>

                    <div className={`stock-status ${product.stock_quantity > 0 ? '' : 'out-of-stock'}`}>
                        <i className={`fas ${product.stock_quantity > 0 ? 'fa-check-circle' : 'fa-times-circle'}`}></i>
                        {product.stock_quantity > 0 ? 'In Stock' : 'Sold Out'}
                    </div>

                    <div className="add-to-cart-section">
                        {product.stock_quantity > 0 ? (
                            <button 
                                className="btn-add-cart" 
                                onClick={handleAddToCart}
                            >
                                <i className="fas fa-shopping-cart"></i>
                                Add to Cart
                            </button>
                        ) : (
                            <button 
                                className="btn-add-cart disabled" 
                                disabled
                                style={{background: '#ccc', cursor: 'not-allowed'}}
                            >
                                <i className="fas fa-times-circle"></i>
                                Sold Out
                            </button>
                        )}
                        <button 
                            className={`btn-wishlist-detail ${isWishlisted ? 'active' : ''}`}
                            onClick={handleWishlist}
                            title="Add to Wishlist"
                        >
                            <i className={`fa${isWishlisted ? 's' : 'r'} fa-heart`}></i>
                        </button>
                    </div>

                    <div className="guarantee-box">
                        <div className="guarantee-item">
                            <i className="fas fa-truck"></i>
                            <span>Free Shipping</span>
                        </div>
                        <div className="guarantee-item">
                            <i className="fas fa-certificate"></i>
                            <span>Authentic</span>
                        </div>
                        <div className="guarantee-item">
                            <i className="fas fa-undo"></i>
                            <span>30 Day Returns</span>
                        </div>
                    </div>

                </div>
            </div>

            {/* Detailed Review Summary for Sold Out items (Positioned above Tabs Header) */}
            {product.stock_quantity <= 0 && (
                <div className="reviews-summary-block" style={{marginTop: '40px', marginBottom: '0', paddingTop: '30px', borderTop: '1px solid #eee'}}>
                    <h3 style={{fontSize: '24px', marginBottom: '10px', fontFamily: 'serif'}}>Customer Reviews</h3>
                    <div style={{display: 'flex', alignItems: 'baseline', gap: '15px', marginBottom: '8px'}}>
                        <span style={{fontSize: '48px', fontWeight: 'bold', color: '#333'}}>
                            {Number(product.avg_rating || 5).toFixed(1)}
                        </span>
                        <div style={{flex: 1}}>
                            <div style={{color: '#ffc107', fontSize: '18px', marginBottom: '5px', whiteSpace: 'nowrap'}}>
                                {[...Array(5)].map((_, i) => (
                                    <i key={i} className={`fas fa-star ${i < Math.round(product.avg_rating || 5) ? '' : 'text-muted'}`} style={{opacity: i < Math.round(product.avg_rating || 5) ? 1 : 0.3}}></i>
                                ))}
                            </div>
                            <p style={{fontSize: '14px', color: '#666', margin: 0}}>
                                Based on {product.reviews?.length || 0} review{product.reviews?.length !== 1 ? 's' : ''}
                            </p>
                        </div>
                    </div>

                    <div className="reviews-list-inline" style={{marginTop: '30px'}}>
                        {product.reviews && product.reviews.length > 0 ? (
                            product.reviews.map((review, idx) => (
                                <div key={idx} className="review-item" style={{marginBottom: '20px', paddingBottom: '20px', borderBottom: '1px solid #f5f5f5'}}>
                                    <div style={{display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px'}}>
                                        <span style={{fontWeight: 'bold', fontSize: '15px'}}>{review.user_name}</span>
                                        <span style={{fontSize: '11px', background: '#333', color: '#fff', padding: '2px 6px', borderRadius: '4px', textTransform: 'uppercase'}}>Verified Purchase</span>
                                    </div>
                                    <div style={{color: '#ffc107', fontSize: '12px', marginBottom: '8px', whiteSpace: 'nowrap'}}>
                                        {[...Array(5)].map((_, i) => (
                                            <i key={i} className={`fas fa-star ${i < review.rating ? '' : 'text-muted'}`}></i>
                                        ))}
                                    </div>
                                    <p style={{fontSize: '12px', color: '#999', marginBottom: '8px'}}>{review.date}</p>
                                    <p style={{fontSize: '14px', lineHeight: '1.5', color: '#444', fontStyle: 'italic'}}>"{review.comment}"</p>
                                </div>
                            ))
                        ) : (
                            <p style={{fontStyle: 'italic', color: '#999'}}>No reviews yet.</p>
                        )}
                    </div>
                </div>
            )}

            {/* Tabs - Show for all but hide Reviews tab if Sold Out */}
            <div className="product-tabs">
                <div className="tabs-header">
                    <button 
                        className={`tab-btn ${activeTab === 'description' ? 'active' : ''}`}
                        onClick={() => setActiveTab('description')}
                    >
                        Description
                    </button>
                    <button 
                        className={`tab-btn ${activeTab === 'shipping' ? 'active' : ''}`}
                        onClick={() => setActiveTab('shipping')}
                    >
                        Shipping & Returns
                    </button>
                    {/* Only show Reviews tab if NOT Sold Out */}
                    {product.stock_quantity > 0 && (
                        <button 
                            className={`tab-btn ${activeTab === 'reviews' ? 'active' : ''}`}
                            onClick={() => setActiveTab('reviews')}
                        >
                            Reviews ({product.reviews?.length || 0})
                        </button>
                    )}
                </div>

                <div className="tabs-content">
                    <div className={`tab-content ${activeTab === 'description' ? 'active' : ''}`}>
                        <div className="product-description">
                            <p>{product.description}</p>
                            <p>Hand-woven by skilled artisans using traditional techniques found in the Atlas Mountains. Each carpet is unique and tells a story through its patterns and colors.</p>
                        </div>
                    </div>
                    <div className={`tab-content ${activeTab === 'shipping' ? 'active' : ''}`}>
                        <div className="shipping-info">
                            <h3>Shipping Information</h3>
                            <p>We offer free worldwide shipping via DHL Express / FedEx.</p>
                            <ul>
                                <li><strong>Processing Time:</strong> 1-3 business days</li>
                                <li><strong>Delivery Time:</strong> 3-7 business days depending on location</li>
                                <li><strong>Tracking:</strong> Tracking number provided upon shipment</li>
                            </ul>
                            <h3>Returns Policy</h3>
                            <p>We accept returns within 30 days of delivery. If you are not completely satisfied with your purchase, you can return it for a full refund or exchange.</p>
                        </div>
                    </div>
                    <div className={`tab-content ${activeTab === 'reviews' ? 'active' : ''}`}>
                        <div className="reviews-container">
                            {product.reviews && product.reviews.length > 0 ? (
                                product.reviews.map((review, idx) => (
                                    <div key={idx} className="review-item">
                                        <div className="review-header">
                                            <span className="reviewer-name">{review.user_name}</span>
                                            <span className="review-date">{review.date}</span>
                                        </div>
                                        <div className="review-rating">
                                            {[...Array(5)].map((_, i) => (
                                                <i key={i} className={`fas fa-star ${i < review.rating ? '' : 'text-muted'}`}></i>
                                            ))}
                                        </div>
                                        <p>{review.comment}</p>
                                    </div>
                                ))
                            ) : (
                                <p>No reviews yet. Be the first to review this product!</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
            
            {/* Product Reviews Section - Only show if In Stock */
            product.stock_quantity > 0 && (
                <div className="container">
                    <ProductReviews productId={id} />
                </div>
            )}
            
        </div>
    </div>
  );
};

export default ProductDetailPage;
