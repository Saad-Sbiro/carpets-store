import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import apiClient from '../api/client';
import './CheckoutPage.css';

const CheckoutPage = () => {
  const { cartCount, fetchCartCount } = useCart();
  const { user, isAuthenticated } = useAuth();
  const { success, error } = useNotification();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState([]);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    notes: ''
  });

  useEffect(() => {
    loadCartItems();
    if (isAuthenticated && user) {
        setFormData(prev => ({
            ...prev,
            firstName: user.first_name || '',
            lastName: user.last_name || '',
            email: user.email || '',
            phone: user.phone || '',
            address: user.address || '',
            city: user.city || '',
            postalCode: user.postal_code || ''
        }));
    }
  }, [isAuthenticated, user]);

  const loadCartItems = async () => {
    try {
        // Use the same endpoint as CartPage
        const response = await apiClient.get('/get-cart-items.php');
        if (response.data.success) {
            setItems(response.data.items);
        } else {
            setItems([]);
        }
    } catch (err) {
        console.error('Failed to load checkout items', err);
        error('Failed to load cart items');
    } finally {
        setLoading(false);
    }
  };

  // Calculate totals
  const subtotal = items.reduce((sum, item) => {
    const price = parseFloat(item.sale_price || item.price);
    return sum + (price * item.quantity);
  }, 0);
  const shipping = 0; // Free shipping for now
  const total = subtotal + shipping;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (items.length === 0) {
        error('Your cart is empty');
        return;
    }

    setLoading(true);

    try {
        const payload = {
            user_id: user ? user.user_id : null,
            items: items.map(item => ({
                product_id: item.product_id,
                quantity: item.quantity,
                price: item.sale_price || item.price
            })),
            total_amount: total,
            shipping_info: formData,
            payment_method: 'cod' // Hardcoded for now
        };

        const response = await apiClient.post('/api/checkout.php', payload);

        if (response.data.success) {
            success('Order placed successfully!');
            // Clear cart (Ideally backend should also handle this or return a clear instruction)
            // For now we might need to manually call remove on each item or have a clear endpoint
            // But let's assume successful checkout implies we should refresh cart
            
            // Redirect to confirmation
            navigate(`/order-confirmation/${response.data.order_id}`);
            
            // Allow cart context to refresh (it might still show items until we actually clear them server side or here)
            // If backend doesn't clear cart, we should. 
            // Since we don't have a clearCart endpoint yet, we rely on the fact that an order was created.
            // If the cart is database-backed, the items should be removed from 'cart' table.
            
            // Let's add a clearCart call if possible or just rely on fetchCartCount
            fetchCartCount(); 
        } else {
            error(response.data.message || 'Failed to place order');
        }
    } catch (err) {
        console.error('Checkout error:', err);
        error('An error occurred during checkout. Please try again.');
    } finally {
        setLoading(false);
    }
  };

  if (loading) {
      return (
          <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>
              <div className="spinner-border" role="status"></div>
              <p>Loading checkout...</p>
          </div>
      );
  }

  if (items.length === 0) {
      return (
          <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>
              <h2>Your cart is empty</h2>
              <button 
                className="btn btn-primary" 
                style={{ marginTop: '1rem' }}
                onClick={() => navigate('/products')}
              >
                  Continue Shopping
              </button>
          </div>
      );
  }

  return (
    <div className="checkout-page container">
      <h1 className="page-title">Checkout</h1>
      
      <div className="checkout-grid">
        {/* Left Column: Form */}
        <div className="checkout-form-section">
          <div className="section-header">
            <h2>Shipping Details</h2>
          </div>
          
          <form id="checkout-form" onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>First Name</label>
                <input 
                  type="text" 
                  name="firstName" 
                  value={formData.firstName} 
                  onChange={handleChange} 
                  required 
                  className="form-control"
                />
              </div>
              <div className="form-group">
                <label>Last Name</label>
                <input 
                  type="text" 
                  name="lastName" 
                  value={formData.lastName} 
                  onChange={handleChange} 
                  required 
                  className="form-control"
                />
              </div>
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <input 
                type="email" 
                name="email" 
                value={formData.email} 
                onChange={handleChange} 
                required 
                className="form-control"
              />
            </div>

            <div className="form-group">
              <label>Phone Number</label>
              <input 
                type="tel" 
                name="phone" 
                value={formData.phone} 
                onChange={handleChange} 
                required 
                className="form-control"
              />
            </div>

            <div className="form-group">
              <label>Address</label>
              <input 
                type="text" 
                name="address" 
                value={formData.address} 
                onChange={handleChange} 
                required 
                className="form-control"
                placeholder="Street address, apartment, etc."
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>City</label>
                <input 
                  type="text" 
                  name="city" 
                  value={formData.city} 
                  onChange={handleChange} 
                  required 
                  className="form-control"
                />
              </div>
              <div className="form-group">
                <label>Postal Code</label>
                <input 
                  type="text" 
                  name="postalCode" 
                  value={formData.postalCode} 
                  onChange={handleChange} 
                  required 
                  className="form-control"
                />
              </div>
            </div>

            <div className="form-group">
              <label>Order Notes (Optional)</label>
              <textarea 
                name="notes" 
                value={formData.notes} 
                onChange={handleChange} 
                className="form-control"
                rows="3"
                placeholder="Notes about your order, e.g. special notes for delivery."
              ></textarea>
            </div>
          </form>
        </div>

        {/* Right Column: Order Summary */}
        <div className="checkout-summary-section">
          <div className="order-summary-card">
            <h3>Order Summary</h3>
            
            <div className="summary-items">
                {items.map(item => (
                    <div key={item.cart_id || item.product_id} className="summary-item">
                        <div className="item-info">
                            <span className="item-name">{item.product_name}</span>
                            <span className="item-quantity">x {item.quantity}</span>
                        </div>
                        <span className="item-price">
                            MAD {Number(item.sale_price || item.price).toLocaleString()}
                        </span>
                    </div>
                ))}
            </div>

            <div className="summary-totals">
                <div className="summary-row">
                    <span>Subtotal</span>
                    <span>MAD {subtotal.toLocaleString()}</span>
                </div>
                <div className="summary-row">
                    <span>Shipping</span>
                    <span>{shipping === 0 ? 'Free' : `MAD ${shipping}`}</span>
                </div>
                <div className="summary-row total">
                    <span>Total</span>
                    <span>MAD {total.toLocaleString()}</span>
                </div>
            </div>

            <div className="payment-method">
                <h4>Payment Method</h4>
                <div className="payment-option selected">
                    <input type="radio" checked readOnly />
                    <label>Cash on Delivery</label>
                </div>
                <p className="payment-desc">Pay with cash upon delivery.</p>
            </div>

            <button 
                type="submit" 
                form="checkout-form" 
                className="btn btn-primary btn-block place-order-btn"
                disabled={loading}
            >
                {loading ? 'Processing...' : 'Place Order'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
