import axios from 'axios';

// Create Axios instance for existing PHP backend
const apiClient = axios.create({
  baseURL: '/',
  withCredentials: true, // Important for PHP sessions
});

// Helper to convert object to URL-encoded form data
export const toFormData = (obj) => {
  const params = new URLSearchParams();
  Object.keys(obj).forEach(key => {
    params.append(key, obj[key]);
  });
  return params.toString();
};

// Response interceptor to handle errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default apiClient;
