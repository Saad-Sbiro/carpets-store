import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from '../../config';

const AdminDashboard = () => {
    const [stats, setStats] = useState({
        orders: 0,
        revenue: 0,
        products: 0,
        customers: 0
    });
    const [recentOrders, setRecentOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/admin/stats.php`, {
                credentials: 'include'
            });
            const data = await response.json();
            
            if (data.stats) {
                setStats(data.stats);
                setRecentOrders(data.recentOrders || []);
            }
        } catch (error) {
            console.error('Error fetching dashboard stats:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="p-5 text-center">Loading dashboard...</div>;

    return (
        <div>
            <h2 className="mb-4">Dashboard Overview</h2>
            
            {/* Stats Cards */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon bg-blue">
                        <i className="fas fa-shopping-cart"></i>
                    </div>
                    <div className="stat-info">
                        <h3>{stats.orders}</h3>
                        <p>Total Orders</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon bg-green">
                        <i className="fas fa-money-bill-wave"></i>
                    </div>
                    <div className="stat-info">
                        <h3>MAD {Number(stats.revenue).toLocaleString()}</h3>
                        <p>Total Revenue</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon bg-orange">
                        <i className="fas fa-box"></i>
                    </div>
                    <div className="stat-info">
                        <h3>{stats.products}</h3>
                        <p>Products</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon bg-purple">
                        <i className="fas fa-users"></i>
                    </div>
                    <div className="stat-info">
                        <h3>{stats.customers}</h3>
                        <p>Customers</p>
                    </div>
                </div>
            </div>

            {/* Recent Orders */}
            <div className="admin-card">
                <div className="admin-card-header">
                    <h3>Recent Orders</h3>
                </div>
                <div style={{ overflowX: 'auto' }}>
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>Customer</th>
                                <th>Date</th>
                                <th>Amount</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentOrders.length > 0 ? (
                                recentOrders.map(order => (
                                    <tr key={order.order_id}>
                                        <td>#{order.order_id}</td>
                                        <td>{order.customer_name || 'Guest'}</td>
                                        <td>{new Date(order.created_at).toLocaleDateString()}</td>
                                        <td>MAD {Number(order.total_amount).toLocaleString()}</td>
                                        <td>
                                            <span className={`status-badge status-${order.status}`}>
                                                {order.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="text-center">No recent orders</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
