import React, { createContext, useContext, useState, useEffect } from 'react';
import { cartAPI } from '../api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    fetchCartCount();
  }, [isAuthenticated]);

  const fetchCartCount = async () => {
    try {
      const response = await cartAPI.getCount();
      if (response.data.success) {
        setCartCount(response.data.cart_count || 0);
      }
    } catch (error) {
      console.error('Failed to fetch cart count:', error);
    }
  };

  const addToCart = async (productId, quantity = 1) => {
    try {
      const response = await cartAPI.add(productId, quantity);
      if (response.data.success) {
        setCartCount(response.data.cart_count || cartCount + 1);
        return { success: true, message: 'Added to cart' };
      }
      return { success: false, message: response.data.message };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to add to cart'
      };
    }
  };

  const removeFromCart = async (cartId) => {
    try {
      const response = await cartAPI.remove(cartId);
      if (response.data.success) {
        await fetchCartCount();
        return { success: true };
      }
      return { success: false, message: response.data.message };
    } catch (error) {
      return { success: false, message: 'Failed to remove from cart' };
    }
  };

  const updateQuantity = async (cartId, quantity) => {
    try {
      const response = await cartAPI.update(cartId, quantity);
      if (response.data.success) {
        return { success: true };
      }
      return { success: false, message: response.data.message };
    } catch (error) {
      return { success: false, message: 'Failed to update quantity' };
    }
  };

  const value = {
    items,
    loading,
    cartCount,
    addToCart,
    removeFromCart,
    updateQuantity,
    fetchCartCount
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export default CartContext;
