import apiClient, { toFormData } from './client';

// Cart endpoints - using existing ajax/cart.php
export const cartAPI = {
  add: (productId, quantity = 1) => 
    apiClient.post('/ajax/cart.php', toFormData({ action: 'add', product_id: productId, quantity })),
  
  update: (cartId, quantity) => 
    apiClient.post('/ajax/cart.php', toFormData({ action: 'update', cart_id: cartId, quantity })),
  
  remove: (cartId) => 
    apiClient.post('/ajax/cart.php', toFormData({ action: 'remove', cart_id: cartId })),
  
  getCount: () => 
    apiClient.post('/ajax/cart.php', toFormData({ action: 'get_count' })),
};

// Wishlist endpoints - using existing ajax/wishlist.php
export const wishlistAPI = {
  toggle: (productId) => 
    apiClient.post('/ajax/wishlist.php', toFormData({ action: 'toggle', product_id: productId })),
};

// Newsletter - using existing ajax/newsletter.php
export const newsletterAPI = {
  subscribe: (email) => 
    apiClient.post('/ajax/newsletter.php', toFormData({ email })),
};

// For pages that need data, we'll fetch from PHP pages directly
// These will be implemented as we convert each page
export const pagesAPI = {
  getProducts: (params) => apiClient.get('/products.php', { params }),
  getProduct: (id) => apiClient.get(`/product.php?id=${id}`),
  getCart: () => apiClient.get('/cart.php'),
  // Add more as needed
};

export default apiClient;
