import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Admin.css';

const AdminLayout = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="admin-container">
            {/* Sidebar */}
            <aside className="admin-sidebar">
                <div className="admin-sidebar-header">
                    <NavLink to="/" className="admin-logo">
                        <i className="fas fa-layer-group"></i> <span>CB Admin</span>
                    </NavLink>
                </div>
                <nav className="admin-nav">
                    <NavLink to="/admin" end className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}>
                        <i className="fas fa-home"></i> <span>Dashboard</span>
                    </NavLink>
                    <NavLink to="/admin/products" className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}>
                        <i className="fas fa-box"></i> <span>Products</span>
                    </NavLink>
                    <NavLink to="/admin/categories" className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}>
                        <i className="fas fa-tags"></i> <span>Categories</span>
                    </NavLink>
                    <NavLink to="/admin/orders" className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}>
                        <i className="fas fa-shopping-cart"></i> <span>Orders</span>
                    </NavLink>
                    <NavLink to="/admin/users" className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}>
                        <i className="fas fa-users"></i> <span>Customers</span>
                    </NavLink>
                    <NavLink to="/admin/messages" className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}>
                        <i className="fas fa-envelope"></i> <span>Messages</span>
                    </NavLink>
                    <NavLink to="/admin/videos" className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}>
                        <i className="fas fa-video"></i> <span>Content/Videos</span>
                    </NavLink>
                    <div style={{ marginTop: 'auto', borderTop: '1px solid #4b545c', paddingTop: '10px' }}>
                         <NavLink to="/" className="admin-nav-item">
                            <i className="fas fa-external-link-alt"></i> <span>View Site</span>
                        </NavLink>
                    </div>
                </nav>
            </aside>

            {/* Main Content */}
            <div className="admin-content">
                {/* Header Removed as per request */}

                {/* Page Content */}
                <main className="admin-main">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;
