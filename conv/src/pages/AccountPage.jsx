import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { FaBox, FaStar, FaHeart, FaUser, FaSignOutAlt, FaTachometerAlt, FaArrowLeft } from 'react-icons/fa';
import '../styles/main.css';
import './AuthPages.css'; // Reusing some auth styles

const AccountPage = () => {
    const { logout, user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const notification = useNotification();
    
    // Determine active tab from hash or default to 'overview'
    const getTabFromHash = () => {
        const hash = location.hash.replace('#', '');
        return ['overview', 'orders', 'reviews', 'wishlist', 'profile'].includes(hash) ? hash : 'overview';
    };

    const [activeTab, setActiveTab] = useState(getTabFromHash());
    const [loading, setLoading] = useState(true);
    const [accountData, setAccountData] = useState(null);
    const [profileForm, setProfileForm] = useState({
        full_name: '', phone: '', address: '', city: '', postal_code: '', country: ''
    });

    useEffect(() => {
        setActiveTab(getTabFromHash());
    }, [location.hash]);

    useEffect(() => {
        const fetchAccountData = async () => {
            try {
                const response = await axios.get('/ajax/account-json.php');
                console.log('Account API Response:', response.data); // Debug log
                if (response.data && response.data.success) {
                    setAccountData(response.data);
                    // Pre-fill profile form
                    if (response.data.user) {
                        setProfileForm({
                            full_name: response.data.user.full_name || '',
                            phone: response.data.user.phone || '',
                            address: response.data.user.address || '',
                            city: response.data.user.city || '',
                            postal_code: response.data.user.postal_code || '',
                            country: response.data.user.country || ''
                        });
                    }
                } else {
                    setError(response.data.message || 'Server returned an error.');
                    if (response.data.debug) console.error('API Debug:', response.data.debug);
                }
            } catch (err) {
                console.error('Failed to fetch account info', err);
                const msg = err.response?.data?.message || err.response?.data?.debug || 'Failed to load account data.';
                setError(msg);
                if (err.response && err.response.status === 401) {
                    logout();
                    navigate('/login');
                }
            } finally {
                setLoading(false);
            }
        };

        fetchAccountData();
    }, [logout, navigate]);

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        try {
            const response = await axios.post('/ajax/account-json.php', profileForm);
            if (response.data.success) {
                notification.success(response.data.message);
                // Refresh data
                const userData = {...accountData.user, ...profileForm};
                setAccountData({...accountData, user: userData});
            } else {
                notification.error(response.data.message);
            }
        } catch (err) {
            notification.error('Failed to update profile');
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/');
    };
    
    // Add missing styles inline for now or move to AccountPage.css later
    const styles = {
        grid: {
            display: 'grid',
            gridTemplateColumns: 'minmax(250px, 1fr) 3fr',
            gap: '30px',
            alignItems: 'start'
        },
        sidebar: {
            background: '#fff',
            borderRadius: '16px',
            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
            overflow: 'hidden'
        },
        sidebarLink: (isActive) => ({
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '16px 20px',
            textDecoration: 'none',
            color: isActive ? '#6366f1' : '#334155',
            backgroundColor: isActive ? '#f1f5f9' : 'transparent',
            fontWeight: isActive ? 600 : 400,
            borderLeft: isActive ? '3px solid #6366f1' : '3px solid transparent'
        })
    };
    
    const [error, setError] = useState(null);

    // If mobile, stack grid
    if (window.innerWidth < 768) {
        styles.grid.gridTemplateColumns = '1fr';
    }

    if (loading) return <div className="container" style={{padding: '40px', textAlign: 'center'}}>Loading account...</div>;
    
    if (error || !accountData) {
        return (
            <div className="container" style={{padding: '60px 20px', textAlign: 'center'}}>
                <div style={{ color: '#ef4444', marginBottom: '20px' }}>
                    <h2 style={{ marginBottom: '10px' }}>Something went wrong</h2>
                    <p>{error || 'Unable to load account information.'}</p>
                </div>
                <button onClick={() => window.location.reload()} className="btn btn-primary">
                    Retry
                </button>
            </div>
        );
    }
    
    if (!accountData) return null; // Should be covered above but safety check

    return (
        <div className="account-page" style={{ padding: '40px 0 80px', backgroundColor: '#f8fafc', minHeight: '80vh' }}>
            <div className="container">
                <div style={{ marginBottom: '30px' }}>
                    <h1 style={{ fontWeight: 700, margin: 0 }}>My Account</h1>
                    <p style={{ color: '#64748b' }}>Manage your profile and orders</p>
                </div>

                <div style={styles.grid}>
                    {/* Sidebar */}
                    <aside style={styles.sidebar}>
                         <div style={{ padding: '24px', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '15px' }}>
                            <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#6366f1', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', fontWeight: 'bold' }}>
                                {accountData.user.full_name ? accountData.user.full_name.charAt(0).toUpperCase() : 'U'}
                            </div>
                            <div>
                                <div style={{ fontWeight: 600, color: '#1e293b' }}>{accountData.user.full_name || 'User'}</div>
                                <div style={{ fontSize: '13px', color: '#64748b' }}>Member since {new Date(accountData.user.created_at).getFullYear()}</div>
                            </div>
                         </div>
                         <nav>
                             <Link to="#overview" style={styles.sidebarLink(activeTab === 'overview')}><FaTachometerAlt /> Overview</Link>
                             <Link to="#orders" style={styles.sidebarLink(activeTab === 'orders')}><FaBox /> Orders</Link>
                             <Link to="#reviews" style={styles.sidebarLink(activeTab === 'reviews')}><FaStar /> Reviews</Link>
                             <Link to="#wishlist" style={styles.sidebarLink(activeTab === 'wishlist')}><FaHeart /> Wishlist</Link>
                             <Link to="#profile" style={styles.sidebarLink(activeTab === 'profile')}><FaUser /> Profile</Link>
                             <button onClick={handleLogout} style={{ ...styles.sidebarLink(false), width: '100%', border: 'none', cursor: 'pointer', textAlign: 'left' }}><FaSignOutAlt /> Logout</button>
                         </nav>
                    </aside>

                    {/* Content */}
                    <main style={{ background: '#fff', borderRadius: '16px', padding: '30px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
                        
                        {/* Overview Tab */}
                        {activeTab === 'overview' && (
                            <div>
                                <h2 style={{ marginBottom: '25px' }}>Dashboard Overview</h2>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '40px' }}>
                                    <div style={{ padding: '20px', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                        <div>
                                            <div style={{ color: '#64748b', fontSize: '14px' }}>Total Orders</div>
                                            <div style={{ fontSize: '24px', fontWeight: 700, color: '#1e293b' }}>{accountData.counts.orders}</div>
                                        </div>
                                        <FaBox size={24} color="#6366f1" />
                                    </div>
                                    <div style={{ padding: '20px', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                        <div>
                                            <div style={{ color: '#64748b', fontSize: '14px' }}>Wishlist Items</div>
                                            <div style={{ fontSize: '24px', fontWeight: 700, color: '#1e293b' }}>{accountData.counts.wishlist}</div>
                                        </div>
                                        <FaHeart size={24} color="#f43f5e" />
                                    </div>
                                </div>
                                
                                <h3>Recent Orders</h3>
                                {accountData.orders.length > 0 ? (
                                    <div style={{ overflowX: 'auto', marginTop: '15px' }}>
                                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                            <thead>
                                                <tr style={{ borderBottom: '2px solid #e2e8f0', textAlign: 'left' }}>
                                                    <th style={{ padding: '12px' }}>Order #</th>
                                                    <th style={{ padding: '12px' }}>Date</th>
                                                    <th style={{ padding: '12px' }}>Status</th>
                                                    <th style={{ padding: '12px' }}>Total</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {accountData.orders.slice(0, 3).map(order => (
                                                    <tr key={order.order_id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                                        <td style={{ padding: '12px', fontWeight: 500 }}>{order.order_number}</td>
                                                        <td style={{ padding: '12px', color: '#64748b' }}>{new Date(order.created_at).toLocaleDateString()}</td>
                                                        <td style={{ padding: '12px' }}>
                                                            <span style={{ 
                                                                padding: '4px 10px', 
                                                                borderRadius: '20px', 
                                                                fontSize: '12px', 
                                                                fontWeight: 600,
                                                                backgroundColor: order.order_status === 'completed' || order.order_status === 'delivered' ? '#dcfce7' : '#fff7ed',
                                                                color: order.order_status === 'completed' || order.order_status === 'delivered' ? '#166534' : '#9a3412'
                                                            }}>
                                                                {order.order_status.toUpperCase()}
                                                            </span>
                                                        </td>
                                                        <td style={{ padding: '12px', fontWeight: 600 }}>${parseFloat(order.grand_total).toFixed(2)}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    <p style={{ color: '#64748b', marginTop: '15px' }}>No orders yet.</p>
                                )}
                            </div>
                        )}

                        {/* Orders Tab */}
                        {activeTab === 'orders' && (
                             <div>
                                <h2 style={{ marginBottom: '25px' }}>My Orders</h2>
                                {accountData.orders.length > 0 ? (
                                    <div style={{ display: 'grid', gap: '20px' }}>
                                        {accountData.orders.map(order => (
                                            <div key={order.order_id} style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '20px' }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', flexWrap: 'wrap', gap: '10px' }}>
                                                    <div>
                                                        <div style={{ fontWeight: 700, color: '#1e293b' }}>Order {order.order_number}</div>
                                                        <div style={{ fontSize: '13px', color: '#64748b' }}>{new Date(order.created_at).toLocaleDateString()}</div>
                                                    </div>
                                                    <div style={{ textAlign: 'right' }}>
                                                        <div style={{ fontWeight: 700, fontSize: '18px' }}>${parseFloat(order.grand_total).toFixed(2)}</div>
                                                        <span style={{ fontSize: '12px', padding: '2px 8px', background: '#f1f5f9', borderRadius: '4px' }}>{order.payment_status}</span>
                                                    </div>
                                                </div>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f1f5f9', paddingTop: '15px' }}>
                                                    <div style={{ fontSize: '14px' }}>
                                                        Status: <span style={{ fontWeight: 600, color: '#6366f1' }}>{order.order_status}</span>
                                                    </div>
                                                    <Link to={`/order-confirmation/${order.order_id}`} className="btn btn-outline" style={{ fontSize: '13px', padding: '6px 12px' }}>
                                                        View Details
                                                    </Link>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div style={{ textAlign: 'center', padding: '40px' }}>
                                        <FaBox size={40} color="#cbd5e1" />
                                        <p style={{ marginTop: '15px', color: '#64748b' }}>You haven't placed any orders yet.</p>
                                        <Link to="/products" className="btn btn-primary" style={{ marginTop: '15px' }}>Start Shopping</Link>
                                    </div>
                                )}
                             </div>
                        )}

                        {/* Reviews Tab */}
                        {activeTab === 'reviews' && (
                            <div>
                                <h2 style={{ marginBottom: '25px' }}>My Reviews</h2>
                                {accountData.purchased_products && accountData.purchased_products.length > 0 ? (
                                    <div style={{ display: 'grid', gap: '20px' }}>
                                        {accountData.purchased_products.map(prod => (
                                            <div key={`${prod.product_id}-${prod.review_id || 'new'}`} style={{ display: 'flex', gap: '20px', padding: '20px', border: '1px solid #e2e8f0', borderRadius: '12px' }}>
                                                <div style={{ width: '80px', height: '80px', borderRadius: '8px', overflow: 'hidden', flexShrink: 0 }}>
                                                    <img src={prod.image_url || '/placeholder.jpg'} alt={prod.product_name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                </div>
                                                <div style={{ flex: 1 }}>
                                                    <h4 style={{ margin: '0 0 5px 0' }}>
                                                        <Link to={`/product/${prod.product_id}`} style={{ textDecoration: 'none', color: '#1e293b' }}>{prod.product_name}</Link>
                                                    </h4>
                                                    {prod.review_id ? (
                                                        <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', marginTop: '10px' }}>
                                                            <div style={{ display: 'flex', color: '#fbbf24', gap: '2px', marginBottom: '5px' }}>
                                                                {[...Array(5)].map((_, i) => (
                                                                    <FaStar key={i} color={i < prod.user_rating ? '#fbbf24' : '#cbd5e1'} size={14} />
                                                                ))}
                                                            </div>
                                                            <p style={{ margin: 0, fontSize: '14px', color: '#334155' }}>"{prod.user_review}"</p>
                                                        </div>
                                                    ) : (
                                                        <div style={{ marginTop: '10px' }}>
                                                            <Link to={`/product/${prod.product_id}#reviews`} className="btn btn-primary" style={{ fontSize: '13px', padding: '6px 12px' }}>
                                                                Write a Review
                                                            </Link>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p style={{ color: '#64748b' }}>No purchased items to review yet.</p>
                                )}
                            </div>
                        )}

                        {/* Wishlist Tab */}
                        {activeTab === 'wishlist' && (
                             <div>
                                <h2 style={{ marginBottom: '25px' }}>My Wishlist</h2>
                                <p style={{ marginBottom: '20px' }}>
                                    <Link to="/wishlist" style={{ color: '#6366f1', textDecoration: 'none', fontWeight: 600 }}>Go to full Wishlist page <FaArrowLeft style={{ transform: 'rotate(180deg)'}} /></Link>
                                </p>
                             </div>
                        )}

                        {/* Profile Tab */}
                        {activeTab === 'profile' && (
                            <div>
                                <h2 style={{ marginBottom: '25px' }}>Edit Profile</h2>
                                <form onSubmit={handleProfileUpdate}>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                                        <div className="form-group">
                                            <label className="form-label">Full Name</label>
                                            <input type="text" className="form-control" 
                                                value={profileForm.full_name} 
                                                onChange={e => setProfileForm({...profileForm, full_name: e.target.value})}
                                                required 
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Phone Number</label>
                                            <input type="tel" className="form-control" 
                                                value={profileForm.phone} 
                                                onChange={e => setProfileForm({...profileForm, phone: e.target.value})}
                                            />
                                        </div>
                                    </div>
                                    
                                    <div className="form-group" style={{ marginBottom: '20px' }}>
                                        <label className="form-label">Email Address</label>
                                        <input type="email" className="form-control" value={accountData.user.email} disabled style={{ backgroundColor: '#f1f5f9' }} />
                                        <small style={{ color: '#94a3b8' }}>Email cannot be changed</small>
                                    </div>

                                    <div className="form-group" style={{ marginBottom: '20px' }}>
                                        <label className="form-label">Address</label>
                                        <input type="text" className="form-control" 
                                            value={profileForm.address} 
                                            onChange={e => setProfileForm({...profileForm, address: e.target.value})}
                                        />
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '20px', marginBottom: '30px' }}>
                                        <div className="form-group">
                                            <label className="form-label">City</label>
                                            <input type="text" className="form-control" 
                                                value={profileForm.city} 
                                                onChange={e => setProfileForm({...profileForm, city: e.target.value})}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Postal Code</label>
                                            <input type="text" className="form-control" 
                                                value={profileForm.postal_code} 
                                                onChange={e => setProfileForm({...profileForm, postal_code: e.target.value})}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Country</label>
                                            <input type="text" className="form-control" 
                                                value={profileForm.country} 
                                                onChange={e => setProfileForm({...profileForm, country: e.target.value})}
                                            />
                                        </div>
                                    </div>

                                    <button type="submit" className="btn btn-primary" style={{ padding: '12px 30px' }}>
                                        Save Changes
                                    </button>
                                </form>
                            </div>
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
};

export default AccountPage;
