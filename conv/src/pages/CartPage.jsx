import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import './CartPage.css';

const CartPage = () => {
    const { removeFromCart, fetchCartCount } = useCart();
    const { isAuthenticated } = useAuth();
    const { success, error: showError } = useNotification();
    const navigate = useNavigate();

    const [cartItems, setCartItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [summary, setSummary] = useState({ subtotal: 0, shipping: 0, total: 0 });

    useEffect(() => {
        loadCartItems();
    }, [isAuthenticated]); // Reload when auth changes

    const loadCartItems = async () => {
        setLoading(true);
        try {
            const response = await fetch('/get-cart-items.php');
            const data = await response.json();
            
            if (data.success) {
                setCartItems(data.items);
                setSummary({
                    subtotal: data.subtotal,
                    shipping: data.shipping,
                    total: data.total
                });
            } else {
                setCartItems([]);
            }
        } catch (err) {
            console.error('Failed to load cart', err);
            showError('Failed to load cart items');
        } finally {
            setLoading(false);
        }
    };

    const handleRemove = async (cartId, productId) => {
        if (!confirm('Are you sure you want to remove this item?')) return;

        // For guest users, we need product_id. For logged in, cart_id (but our context handles abstraction usually)
        // Wait, context.removeFromCart expects cartId? 
        // Let's check CartContext. 
        // Logged in uses cart_id. Guest uses product_id (via 'remove_session').
        // We passed both to the function.
        
        let idToRemove = isAuthenticated ? cartId : productId;
        
        // Actually the backend 'remove' action checks logged in status.
        // If guest, expected 'product_id' in API. But CartContext 'remove' wraps 'remove' action which expects 'cart_id'.
        // Wait, CartContext implementation:
        // const removeFromCart = async (cartId) => ... action: 'remove', cart_id: cartId
        
        // ISSUE: Guest users removal in CartContext might be missing handling for 'product_id'.
        // For now, let's try calling the API directly via fetch to avoid Context limitation if any, 
        // OR better, update Context. But for speed, let's call the remove logic here manually if needed, 
        // or rely on context if it works.
        
        // Actually, let's fix this properly. If guest, we call remove_session.
        
        try {
            const formData = new FormData();
            if (isAuthenticated) {
                formData.append('action', 'remove');
                formData.append('cart_id', cartId);
            } else {
                formData.append('action', 'remove_session');
                formData.append('product_id', productId);
            }
            
            const response = await fetch('/ajax/cart.php', {
                method: 'POST',
                body: formData
            });
            const result = await response.json();
            
            if (result.success) {
                success('Item removed');
                loadCartItems(); // Reload list
                fetchCartCount(); // Update header badge
            } else {
                showError(result.message || 'Failed to remove');
            }
        } catch (err) {
            showError('Error removing item');
        }
    };

    // Helper for image path
    const getImagePath = (path) => {
        if (!path) return '';
        return path.startsWith('http') ? path : `/${path.replace(/^\//, '')}`;
    };

    if (loading) {
        return (
            <div className="cart-page">
                <div className="container" style={{textAlign: 'center', padding: '100px 0'}}>
                    <div className="spinner-border" role="status"></div>
                    <p>Loading your cart...</p>
                </div>
            </div>
        );
    }

    if (cartItems.length === 0) {
        return (
            <div className="cart-page">
                <div className="container">
                    <h1 className="page-title">Shopping Cart</h1>
                    <div className="empty-cart">
                        <i className="fas fa-shopping-cart"></i>
                        <h2>Your cart is empty</h2>
                        <p>Looks like you haven't added any items to your cart yet.</p>
                        <Link to="/products" className="btn btn-primary" style={{padding: '15px 30px', fontSize: '18px'}}>
                            <i className="fas fa-shopping-bag"></i> Start Shopping
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="cart-page">
            <div className="container">
                <h1 className="page-title">Shopping Cart</h1>
                
                <div className="cart-container">
                    {/* Cart Items List */}
                    <div className="cart-items">
                        {cartItems.map((item) => (
                            <div className="cart-item" key={item.cart_id || item.product_id}>
                                <div className="cart-item-image">
                                    <img src={getImagePath(item.image_url)} alt={item.product_name} />
                                </div>
                                
                                <div className="cart-item-details">
                                    <h3 className="cart-item-title">
                                        <Link to={`/product/${item.product_id}`}>
                                            {item.product_name}
                                        </Link>
                                    </h3>
                                    
                                    <div className="cart-item-price">
                                        {item.sale_price ? (
                                            <>
                                                {parseFloat(item.sale_price).toFixed(2)} MAD
                                                <span className="cart-item-price-original">
                                                    {parseFloat(item.price).toFixed(2)} MAD
                                                </span>
                                            </>
                                        ) : (
                                            `${parseFloat(item.price).toFixed(2)} MAD`
                                        )}
                                    </div>
                                    
                                    <div style={{padding: '8px 0', color: '#666', fontSize: '14px'}}>
                                        Quantity: {item.quantity} 
                                        {/* Since quantity is always 1 for unique items, we display text */}
                                    </div>
                                </div>
                                
                                <div className="cart-item-actions">
                                    <div className="cart-item-total">
                                        {parseFloat(item.total).toFixed(2)} MAD
                                    </div>
                                    <button 
                                        className="remove-btn"
                                        onClick={() => handleRemove(item.cart_id, item.product_id)}
                                    >
                                        <i className="fas fa-trash"></i> Remove
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                    
                    {/* Summary Sidebar */}
                    <div className="cart-summary">
                        <h2 className="summary-title">Order Summary</h2>
                        
                        <div className="summary-row">
                            <span className="summary-label">Subtotal ({cartItems.length} items)</span>
                            <span className="summary-value">{parseFloat(summary.subtotal).toFixed(2)} MAD</span>
                        </div>
                        
                        <div className="summary-row">
                            <span className="summary-label">Shipping</span>
                            <span className="summary-value">FREE</span>
                        </div>
                        
                        <div className="summary-row total">
                            <span>Total</span>
                            <span>{parseFloat(summary.total).toFixed(2)} MAD</span>
                        </div>
                        
                        <Link to="/checkout" className="checkout-btn">
                            <i className="fas fa-lock"></i> Proceed to Checkout
                        </Link>
                        
                        {!isAuthenticated && (
                            <div className="auth-promo">
                                <p style={{fontSize: '14px', color: '#666', marginBottom: '10px'}}>
                                    Already have an account?
                                </p>
                                <Link to="/login?redirect=checkout" className="btn btn-outline" style={{display: 'block', width: '100%', marginBottom: '10px', textAlign: 'center'}}>
                                    <i className="fas fa-sign-in-alt"></i> Login for Faster Checkout
                                </Link>
                                <p style={{fontSize: '13px', color: '#666'}}>
                                    New customer? <Link to="/register" style={{color: '#d4a574'}}>Create an account</Link>
                                </p>
                            </div>
                        )}
                        
                        <Link to="/products" className="continue-shopping">
                            <i className="fas fa-arrow-left"></i> Continue Shopping
                        </Link>
                        
                        <div style={{marginTop: '25px', paddingTop: '25px', borderTop: '1px solid #eee'}}>
                            <p style={{fontSize: '13px', color: '#999', textAlign: 'center', lineHeight: '1.6'}}>
                                <i className="fas fa-shield-alt"></i> Secure Checkout<br/>
                                <i className="fas fa-truck"></i> Free shipping on all orders<br/>
                                <i className="fas fa-undo"></i> 30-day return policy
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CartPage;
