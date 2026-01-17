import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const AdminRedirectWrapper = ({ children }) => {
  const { user } = useAuth();
  
  if (user?.user_type === 'admin') {
    return <Navigate to="/admin" replace />;
  }
  
  return children;
};

export default AdminRedirectWrapper;
