import React, { useState, useEffect } from 'react';
import apiClient from '../../../api/client';
import { useNotification } from '../../../context/NotificationContext';

const AdminOrders = () => {
    const { success, error } = useNotification();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    
    // Modal State
    const [showModal, setShowModal] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [statusUpdating, setStatusUpdating] = useState(false);

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async (query = '') => {
        try {
            setLoading(true);
            const url = query 
                ? `/api/admin/orders.php?q=${encodeURIComponent(query)}` 
                : `/api/admin/orders.php`;
                
            const response = await apiClient.get(url);
            
            if (response.data.orders) {
                setOrders(response.data.orders);
            }
        } catch (err) {
            console.error('Error fetching orders:', err);
            error('Failed to load orders');
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        fetchOrders(searchTerm);
    };

    const handleView = async (id) => {
        try {
            const response = await apiClient.get(`/api/admin/orders.php?id=${id}`);
            
            if (response.data.order) {
                // Parse shipping address if it's a string
                let orderData = response.data.order;
                try {
                    if (typeof orderData.shipping_address === 'string') {
                        const shipping = JSON.parse(orderData.shipping_address);
                        // Merge parsed address for easier display
                        orderData = { 
                            ...orderData, 
                            ...shipping,
                            // Ensure country defaults if missing
                            country: shipping.country || 'Morocco' 
                        };
                    }
                } catch (e) {
                    // console.warn('Legacy address format detected, using fallback');
                    // If parsing fails, create a fallback structure 
                    orderData = {
                        ...orderData,
                        firstName: 'Customer',
                        lastName: '',
                        address: orderData.shipping_address,
                        city: orderData.shipping_city || '',
                        postalCode: orderData.shipping_postal_code || '',
                        country: orderData.shipping_country || 'Morocco'
                    };
                }
                
                setSelectedOrder(orderData);
                setShowModal(true);
            }
        } catch (err) {
            error('Error fetching order details');
        }
    };

    const handleUpdateStatus = async (newStatus) => {
        if (!selectedOrder) return;
        setStatusUpdating(true);
        try {
            // Using URLSearchParams to send as form-data which is more reliable with standard PHP setup
            const params = new URLSearchParams();
            params.append('order_id', selectedOrder.order_id);
            params.append('status', newStatus);

            const response = await apiClient.post('/api/admin/orders.php', params);

            if (response.data.success) {
                success('Order status updated');
                setSelectedOrder({ ...selectedOrder, status: newStatus });
                fetchOrders(searchTerm); // Refresh list
            } else {
                console.error('Update failed response:', response.data);
                error(response.data.message || response.data.error || 'Update failed');
            }
        } catch (err) {
            console.error('Update status error:', err);
            error(err.response?.data?.error || err.message || 'Error updating status');
        } finally {
            setStatusUpdating(false);
        }
    };

    const handleGenerateReviewLink = async (orderItemId, productName) => {
        console.log('Generating review link for order_item_id:', orderItemId);
        try {
            const response = await apiClient.post('/api/admin/generate-review-token.php', {
                order_item_id: orderItemId
            });

            console.log('Response:', response.data);

            if (response.data.success) {
                const fullUrl = `${window.location.origin}${response.data.review_url}`;
                
                // Copy to clipboard
                await navigator.clipboard.writeText(fullUrl);
                
                success(`Review link copied to clipboard!${response.data.already_submitted ? ' (Already submitted)' : ''}`);
            } else {
                console.error('API returned error:', response.data);
                error(response.data.message || 'Failed to generate review link');
            }
        } catch (err) {
            console.error('Error generating review link:', err);
            console.error('Error details:', err.response?.data);
            console.error('Error status:', err.response?.status);
            error('Failed to generate review link: ' + (err.response?.data?.message || err.message));
        }
    };

    const handlePrint = () => {
        if (!selectedOrder) return;

        const printWindow = window.open('', '', 'width=800,height=600');
        const orderDate = new Date(selectedOrder.created_at).toLocaleDateString();
        
        let guestName = selectedOrder.full_name || `${selectedOrder.firstName || ''} ${selectedOrder.lastName || ''}`;
        let guestEmail = selectedOrder.email || selectedOrder.shipping_info?.email || 'N/A';
        
        // Items HTML
        const itemsHtml = selectedOrder.items.map(item => `
            <tr>
                <td style="padding: 10px; border-bottom: 1px solid #eee;">${item.product_name}</td>
                <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
                <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">MAD ${Number(item.unit_price || item.price).toLocaleString()}</td>
                <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">MAD ${(Number(item.unit_price || item.price) * item.quantity).toLocaleString()}</td>
            </tr>
        `).join('');

        printWindow.document.write(`
            <html>
            <head>
                <title>INVOICE #${selectedOrder.order_id}</title>
                <style>
                    body { font-family: 'Helvetica', sans-serif; padding: 40px; color: #333; }
                    .header { display: flex; justify-content: space-between; margin-bottom: 40px; border-bottom: 2px solid #ccc; padding-bottom: 20px; }
                    .logo { height: 60px; }
                    .company-info { text-align: right; font-size: 14px; color: #666; }
                    .invoice-title { font-size: 28px; font-weight: bold; color: #c8a165; margin: 0; }
                    .invoice-details { margin-top: 5px; font-size: 14px; color: #555; }
                    .billing-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-bottom: 40px; }
                    .bill-to h4 { margin: 0 0 10px 0; font-size: 16px; color: #c8a165; text-transform: uppercase; }
                    .bill-to p { margin: 0; font-size: 14px; line-height: 1.5; color: #444; }
                    table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
                    th { text-align: left; padding: 12px; background: #f9f9f9; font-weight: bold; font-size: 14px; text-transform: uppercase; color: #555; border-bottom: 1px solid #ccc; }
                    .totals { width: 300px; margin-left: auto; }
                    .totals-row { display: flex; justify-content: space-between; padding: 8px 0; font-size: 14px; }
                    .totals-row.final { font-weight: bold; font-size: 18px; border-top: 2px solid #333; margin-top: 10px; padding-top: 10px; }
                    .footer { text-align: center; margin-top: 60px; font-size: 12px; color: #999; border-top: 1px solid #eee; padding-top: 20px; }
                </style>
            </head>
            <body>
                <div class="header">
                    <div>
                        <img src="/logoc.png" class="logo" alt="Logo" onerror="this.style.display='none'"> 
                        <div style="font-weight: bold; margin-top:10px;">Carpet Brothers</div>
                    </div>
                    <div class="company-info">
                        <div class="invoice-title">INVOICE</div>
                        <div class="invoice-details">Order #${selectedOrder.order_id}</div>
                        <div class="invoice-details">Date: ${orderDate}</div>
                    </div>
                </div>

                <div class="billing-grid">
                    <div class="bill-to">
                        <h4>Bill To:</h4>
                        <p><strong>${guestName}</strong></p>
                        <p>${selectedOrder.address || ''}<br>
                        ${selectedOrder.city || ''}, ${selectedOrder.postalCode || ''}<br>
                        ${selectedOrder.country || 'Morocco'}</p>
                        <p style="margin-top: 10px;">${guestEmail}</p>
                        <p>${selectedOrder.phone || ''}</p>
                    </div>
                    <div class="bill-to" style="text-align: right;">
                        <h4>Payment:</h4>
                        <p>Method: ${selectedOrder.payment_method?.toUpperCase() || 'COD'}</p>
                        <p>Status: <span style="font-weight:bold;">${selectedOrder.status?.toUpperCase() || 'PENDING'}</span></p>
                    </div>
                </div>

                <table>
                    <thead>
                        <tr>
                            <th>Item</th>
                            <th style="text-align: center;">Qty</th>
                            <th style="text-align: right;">Price</th>
                            <th style="text-align: right;">Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${itemsHtml}
                    </tbody>
                </table>

                <div class="totals">
                    <div class="totals-row">
                        <span>Subtotal:</span>
                        <span>MAD ${Number(selectedOrder.total_amount).toLocaleString()}</span>
                    </div>
                    <div class="totals-row">
                        <span>Shipping:</span>
                        <span>Free</span>
                    </div>
                    <div class="totals-row final">
                        <span>Total:</span>
                        <span>MAD ${Number(selectedOrder.total_amount).toLocaleString()}</span>
                    </div>
                </div>

                <div class="footer">
                    <p>Thank you for your business!</p>
                    <p>Local Carpets - 123 Artisan Way, Marrakech, Morocco</p>
                </div>
                <script>
                    window.onload = function() { window.print(); }
                </script>
            </body>
            </html>
        `);
        printWindow.document.close();
    };

    return (
        <div>
            <div className="admin-card-header" style={{ marginBottom: '20px' }}>
                <h3>Orders</h3>
                <form onSubmit={handleSearch} style={{ display: 'flex', gap: '5px' }}>
                    <input 
                        type="text" 
                        placeholder="Search ID, Name..." 
                        className="form-control"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{ padding: '8px 12px' }}
                    />
                    <button className="btn btn-secondary btn-sm">Search</button>
                </form>
            </div>

            <div className="admin-card">
                {loading ? (
                    <div className="text-center p-4">Loading orders...</div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Customer</th>
                                    <th>Date</th>
                                    <th>Items</th>
                                    <th>Total</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orders.map(order => {
                                    // Parse shipping info for list view if needed
                                    let guestName = 'Guest';
                                    let guestEmail = 'N/A';
                                    try {
                                        if (order.shipping_address) {
                                            const shipping = JSON.parse(order.shipping_address);
                                            guestName = `${shipping.firstName} ${shipping.lastName}`;
                                            guestEmail = shipping.email;
                                        }
                                    } catch(e) {}

                                    return (
                                    <tr key={order.order_id}>
                                        <td>#{order.order_id}</td>
                                        <td>
                                            <div>{order.full_name || guestName}</div>
                                            <small className="text-muted">{order.email || guestEmail}</small>
                                        </td>
                                        <td>{new Date(order.created_at).toLocaleDateString()}</td>
                                        <td>{order.item_count}</td>
                                        <td>MAD {Number(order.total_amount).toLocaleString()}</td>
                                        <td>
                                            <span className={`status-badge status-${order.status}`}>
                                                {order.status}
                                            </span>
                                        </td>
                                        <td>
                                            <button className="action-btn btn-view" onClick={() => handleView(order.order_id)}>
                                                <i className="fas fa-eye"></i> View
                                            </button>
                                        </td>
                                    </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Order Details Modal */}
            {showModal && selectedOrder && (
                <div className="modal-backdrop" style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
                }}>
                    <div className="modal-content" style={{
                        background: 'white', padding: '25px', borderRadius: '8px', width: '90%', maxWidth: '800px',
                        maxHeight: '90vh', overflowY: 'auto'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', borderBottom: '1px solid #eee', paddingBottom: '10px' }}>
                            <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                                <h3 style={{ margin: 0 }}>Order #{selectedOrder.order_id}</h3>
                                <button 
                                    onClick={handlePrint}
                                    className="btn btn-secondary btn-sm"
                                    style={{ display: 'flex', alignItems: 'center', gap: '5px' }}
                                >
                                    <i className="fas fa-print"></i> Print Invoice
                                </button>
                            </div>
                            <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}>&times;</button>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', marginBottom: '30px' }}>
                            <div>
                                <h4>Customer Details</h4>
                                <p><strong>Name:</strong> {selectedOrder.full_name || `${selectedOrder.firstName || ''} ${selectedOrder.lastName || ''}`}</p>
                                <p><strong>Email:</strong> {selectedOrder.email}</p>
                                <p><strong>Phone:</strong> {selectedOrder.phone || 'N/A'}</p>
                                <p><strong>Address:</strong><br />
                                {selectedOrder.address}<br />
                                {selectedOrder.city}, {selectedOrder.postalCode}<br />
                                {selectedOrder.country}
                                </p>
                            </div>
                            <div>
                                <h4>Order Info</h4>
                                <p><strong>Date:</strong> {new Date(selectedOrder.created_at).toLocaleString()}</p>
                                <p><strong>Payment Method:</strong> {selectedOrder.payment_method}</p>
                                <div style={{ marginTop: '15px' }}>
                                    <strong>Status:</strong><br/>
                                    <div style={{ display: 'flex', gap: '10px', marginTop: '5px' }}>
                                        <select 
                                            className="form-control" 
                                            value={selectedOrder.status}
                                            onChange={(e) => handleUpdateStatus(e.target.value)}
                                            disabled={statusUpdating}
                                        >
                                            <option value="pending">Pending</option>
                                            <option value="processing">Processing</option>
                                            <option value="shipped">Shipped</option>
                                            <option value="delivered">Delivered</option>
                                            <option value="cancelled">Cancelled</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <h4>Order Items</h4>
                        <table className="admin-table" style={{ marginTop: '10px' }}>
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>Price</th>
                                    <th>Qty</th>
                                    <th>Total</th>
                                    <th>Review Link</th>
                                </tr>
                            </thead>
                            <tbody>
                                {selectedOrder.items?.map((item, idx) => {
                                    // Debug: log first item to see structure
                                    if (idx === 0) console.log('Order item structure:', item);
                                    return (
                                    <tr key={idx}>
                                        <td style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            {item.product_image && (
                                                <img 
                                                  src={item.product_image.startsWith('http') ? item.product_image : `/serve-media.php?type=product&file=${encodeURIComponent(item.product_image)}`} 
                                                  alt="" 
                                                  style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px' }} 
                                                  onError={(e) => { e.target.style.display = 'none'; }}
                                                />
                                            )}
                                            {item.product_name}
                                        </td>
                                        <td>MAD {Number(item.unit_price || item.price).toLocaleString()}</td>
                                        <td>{item.quantity}</td>
                                        <td>MAD {(Number(item.unit_price || item.price) * item.quantity).toLocaleString()}</td>
                                        <td>
                                            <button
                                                className="btn btn-sm btn-secondary"
                                                onClick={() => handleGenerateReviewLink(item.order_item_id, item.product_name)}
                                                style={{ fontSize: '12px', padding: '5px 10px', whiteSpace: 'nowrap' }}
                                                title="Generate and copy review link"
                                            >
                                                <i className="fas fa-link"></i> {item.review_submitted ? 'Submitted' : 'Get Link'}
                                            </button>
                                        </td>
                                    </tr>
                                    );
                                })}
                                <tr style={{ fontWeight: 'bold', background: '#f8f9fa' }}>
                                    <td colSpan="3" style={{ textAlign: 'right' }}>Total:</td>
                                    <td>MAD {Number(selectedOrder.total_amount).toLocaleString()}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminOrders;
