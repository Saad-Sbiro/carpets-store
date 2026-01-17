import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../context/CartContext';
import { useNotification } from '../context/NotificationContext';
import { FaHeart, FaShoppingCart, FaTrash, FaSadTear } from 'react-icons/fa';
import '../styles/main.css';

// Reuse product styles roughly or define specific ones.
// We'll use inline or basic styles for speed, or match ProductsPage cards.

const WishlistPage = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const { addToCart } = useCart();
    const { success, error: showError } = useNotification();

    const fetchWishlist = async () => {
        try {
            const response = await axios.get('/ajax/wishlist-json.php');
            if (response.data.success) {
                setItems(response.data.items);
            }
        } catch (err) {
            console.error('Failed to fetch wishlist', err);
            // Optionally redirect to login if 401
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchWishlist();
    }, []);

    const handleRemove = async (productId) => {
        try {
            const response = await axios.delete(`/ajax/wishlist-json.php?id=${productId}`);
            if (response.data.success) {
                success('Removed from wishlist');
                // Remove locally
                setItems(prev => prev.filter(item => item.product_id !== productId));
            } else {
                showError('Failed to remove item');
            }
        } catch (err) {
            showError('Error removing item');
        }
    };

    const handleAddToCart = (product) => {
        addToCart(product);
        success('Added to cart!');
    };

    if (loading) return <div className="container" style={{padding: '40px', textAlign:'center'}}>Loading wishlist...</div>;

    return (
        <div className="wishlist-page" style={{ padding: '40px 0 80px', minHeight: '60vh' }}>
            <div className="container">
                <div className="page-header" style={{ marginBottom: '30px', textAlign: 'center' }}>
                    <h1 style={{ fontWeight: 700, color: '#1e293b' }}>My Wishlist</h1>
                    <p style={{ color: '#64748b' }}>Your saved favorite carpets</p>
                </div>

                {items.length === 0 ? (
                    <div className="empty-state" style={{ textAlign: 'center', padding: '60px 20px', background: '#fff', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
                        <FaHeart style={{ fontSize: '56px', color: '#e2e8f0', marginBottom: '20px' }} />
                        <h3 style={{ fontSize: '24px', marginBottom: '10px', color: '#334155' }}>Your wishlist is empty</h3>
                        <p style={{ color: '#64748b', marginBottom: '25px' }}>Explore our collection and save your favorites for later.</p>
                        <Link to="/products" className="btn btn-primary">
                            Browse Collection
                        </Link>
                    </div>
                ) : (
                    <div className="wishlist-grid" style={{ 
                        display: 'grid', 
                        gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', 
                        gap: '25px' 
                    }}>
                        {items.map(item => (
                            <div key={item.product_id} className="wishlist-card" style={{
                                background: '#fff',
                                borderRadius: '16px',
                                overflow: 'hidden',
                                boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                                border: '1px solid #e2e8f0',
                                display: 'flex',
                                flexDirection: 'column'
                            }}>
                                <div style={{ position: 'relative', paddingTop: '75%' }}>
                                    <img 
                                        src={item.image_url || '/assets/images/placeholder.jpg'} 
                                        alt={item.product_name}
                                        style={{
                                            position: 'absolute',
                                            top: 0,
                                            left: 0,
                                            width: '100%',
                                            height: '100%',
                                            objectFit: 'cover'
                                        }}
                                    />
                                    <button 
                                        onClick={() => handleRemove(item.product_id)}
                                        style={{
                                            position: 'absolute',
                                            top: '10px',
                                            right: '10px',
                                            background: 'rgba(255,255,255,0.9)',
                                            border: 'none',
                                            borderRadius: '50%',
                                            width: '32px',
                                            height: '32px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            color: '#ef4444',
                                            cursor: 'pointer',
                                            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                                        }}
                                        title="Remove from wishlist"
                                    >
                                        <FaTrash size={14} />
                                    </button>
                                </div>
                                
                                <div className="card-body" style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                                    <Link to={`/product/${item.product_id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                                        <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '8px', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
                                            {item.product_name}
                                        </h3>
                                    </Link>
                                    
                                    <div className="price-tag" style={{ marginBottom: '15px' }}>
                                        {item.sale_price ? (
                                            <>
                                                <span style={{ fontWeight: 700, color: '#6366f1', marginRight: '8px' }}>
                                                    ${parseFloat(item.sale_price).toFixed(2)}
                                                </span>
                                                <span style={{ textDecoration: 'line-through', color: '#94a3b8', fontSize: '14px' }}>
                                                    ${parseFloat(item.price).toFixed(2)}
                                                </span>
                                            </>
                                        ) : (
                                            <span style={{ fontWeight: 700, color: '#1e293b' }}>
                                                ${parseFloat(item.price).toFixed(2)}
                                            </span>
                                        )}
                                    </div>
                                    
                                    <div style={{ marginTop: 'auto' }}>
                                        <button 
                                            onClick={() => handleAddToCart(item)}
                                            className="btn btn-outline"
                                            style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                                        >
                                            <FaShoppingCart /> Add to Cart
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default WishlistPage;
