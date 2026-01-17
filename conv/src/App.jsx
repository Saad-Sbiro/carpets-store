import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { NotificationProvider } from './context/NotificationContext';
import axios from 'axios';

// Layout
import PublicLayout from './components/Layout/PublicLayout';
import Notification from './components/Common/Notification';

// Pages
import HomePage from './pages/HomePage';
import TestDatabase from './pages/TestDatabase';
import ProductsPage from './pages/ProductsPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CartPage from './pages/CartPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import {
  CheckoutPage,
  AccountPage,
  WishlistPage,
  CustomOrderPage,
  AboutPage,
  ContactPage,
  OrderConfirmationPage,
  ForgotPasswordPage,
  ResetPasswordPage,
  MaintenancePage,
  NotFoundPage
} from './pages/index.jsx';
import ReviewPage from './pages/ReviewPage';

// Admin Pages
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminCategories from './pages/admin/Categories/AdminCategories';
import AdminProducts from './pages/admin/Products/AdminProducts';
import AdminOrders from './pages/admin/Orders/AdminOrders';
import AdminUsers from './pages/admin/Users/AdminUsers';
import AdminMessages from './pages/admin/AdminMessages';
import AdminVideos from './pages/admin/Videos/AdminVideos';
import ProtectedRoute from './components/Common/ProtectedRoute';
import AdminRedirectWrapper from './components/Common/AdminRedirectWrapper';

// Common
import ScrollToTop from './components/Common/ScrollToTop';

// Styles
import './styles/main.css';

function App() {
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [checkingMaintenance, setCheckingMaintenance] = useState(true);

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const response = await axios.get('/ajax/check-global-status.php');
        if (response.data && response.data.maintenance_mode) {
           setMaintenanceMode(true);
        }
      } catch (error) {
        console.error('Failed to check status', error);
      } finally {
        setCheckingMaintenance(false);
      }
    };
    checkStatus();
  }, []);

  if (maintenanceMode) {
    return <MaintenancePage />;
  }

  if (checkingMaintenance) {
    return <div className="loading-screen">Loading...</div>; // Simple loading or component
  }

  return (
    <Router>
      <ScrollToTop />
      <NotificationProvider>
        <AuthProvider>
          <CartProvider>
            <div className="app">
              <Routes>
                {/* Public Routes with Header & Footer */}
                <Route element={<PublicLayout />}>
                    {/* Test route */}
                    <Route path="/test-database" element={<TestDatabase />} />
                    
                    {/* Public pages */}
                    <Route path="/" element={<HomePage />} />
                    <Route path="/products" element={<ProductsPage />} />
                    <Route path="/product/:id" element={<ProductDetailPage />} />
                    <Route path="/cart" element={<CartPage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="/custom-order" element={<CustomOrderPage />} />
                    <Route path="/review/:token" element={<ReviewPage />} />
                    
                    {/* Auth routes */}
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                    <Route path="/reset-password" element={<ResetPasswordPage />} />
                    
                    {/* Protected User routes */}
                    <Route path="/checkout" element={<CheckoutPage />} />
                    <Route path="/account/*" element={
                      <ProtectedRoute>
                         <AdminRedirectWrapper>
                            <AccountPage />
                         </AdminRedirectWrapper>
                      </ProtectedRoute>
                    } />
                    <Route path="/wishlist" element={<WishlistPage />} />
                    <Route path="/order-confirmation/:orderId" element={<OrderConfirmationPage />} />

                    {/* 404 Route (inside layout) */}
                    <Route path="*" element={<NotFoundPage />} />
                </Route>
                
                {/* Admin routes (No Header/Footer from PublicLayout) */}
                <Route path="/admin" element={
                  <ProtectedRoute adminOnly={true}>
                    <AdminLayout />
                  </ProtectedRoute>
                }>
                  <Route index element={<AdminDashboard />} />
                  <Route path="categories" element={<AdminCategories />} />
                  <Route path="products" element={<AdminProducts />} />
                  <Route path="orders" element={<AdminOrders />} />
                  <Route path="users" element={<AdminUsers />} />
                  <Route path="messages" element={<AdminMessages />} />
                  <Route path="videos" element={<AdminVideos />} />
                </Route>

              </Routes>
              
              <Notification />
            </div>
          </CartProvider>
        </AuthProvider>
      </NotificationProvider>
    </Router>
  );
}

export default App;
