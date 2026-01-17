import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { FaEnvelope, FaLock, FaSignInAlt } from 'react-icons/fa';
import './AuthPages.css';

const LoginPage = () => {
    const { login } = useAuth();
    const { success, error: showError } = useNotification();
    const navigate = useNavigate();
    const location = useLocation();
    
    // Redirect logic if 'redirect' param is present
    const searchParams = new URLSearchParams(location.search);
    const redirectPath = searchParams.get('redirect') || '/account';

    const [formData, setFormData] = useState({
        email: '',
        password: '',
        remember: false
    });
    const [submitting, setSubmitting] = useState(false);

    // Initial check for errors from OAuth redirect
    React.useEffect(() => {
        const error = searchParams.get('error');
        const msg = searchParams.get('msg');
        if (error) {
            const errorMessages = {
                'google_auth_failed': 'Google authorization failed.',
                'invalid_state': 'Security token mismatch. Please try again.',
                'google_login_failed': 'Failed to process Google login.'
            };
            
            let fullMessage = errorMessages[error] || 'An error occurred during authentication.';
            if (msg) {
                fullMessage += ` Details: ${decodeURIComponent(msg)}`;
            }
            
            showError(fullMessage);
            // Clean up the URL
            navigate('/login', { replace: true });
        }
    }, []);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        
        try {
            const formDataObj = new FormData();
            formDataObj.append('email', formData.email);
            formDataObj.append('password', formData.password);
            if(formData.remember) formDataObj.append('remember', 'true');

            // Direct API call to see raw response in network tab too
            console.log('Sending Login Request...', Object.fromEntries(formDataObj));
            
            // We use the context login function, but let's debug what it does
            const result = await login(formData.email, formData.password, formData.remember);
            console.log('Login Result:', result); // DEBUG LOG
            
            if (result.success) {
                success('Welcome back!');
                navigate(redirectPath);
            } else {
                showError(result.message || 'Login failed');
            }
        } catch (err) {
            showError('An error occurred during login');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <section className="auth-page">
            <div className="container">
                <div className="auth-container">
                    <div className="auth-header">
                        <h1>Welcome Back</h1>
                        <p>Login to your account to continue shopping</p>
                    </div>
                    
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label className="form-label">Email Address</label>
                            <div className="input-icon">
                                <FaEnvelope />
                                <input 
                                    type="email" 
                                    name="email" 
                                    className="form-control" 
                                    placeholder="your@email.com" 
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>
                        
                        <div className="form-group">
                            <label className="form-label">Password</label>
                            <div className="input-icon">
                                <FaLock />
                                <input 
                                    type="password" 
                                    name="password" 
                                    className="form-control" 
                                    placeholder="Enter your password" 
                                    value={formData.password}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>
                        
                        <div className="form-options">
                            <label className="checkbox-label">
                                <input 
                                    type="checkbox" 
                                    name="remember"
                                    checked={formData.remember}
                                    onChange={handleChange}
                                />
                                <span>Remember me</span>
                            </label>
                            <Link to="/forgot-password" class="forgot-link">Forgot Password?</Link>
                        </div>
                        
                        <button type="submit" className="btn btn-primary" style={{width: '100%'}} disabled={submitting}>
                            {submitting ? 'Logging in...' : <><FaSignInAlt /> Login</>}
                        </button>
                    </form>
                    
                    <div className="divider">
                        <span>OR</span>
                    </div>
                    
                    <button 
                        type="button"
                        className="btn-google" 
                        onClick={async (e) => {
                            e.preventDefault(); 
                            try {
                                const res = await fetch('/ajax/get-google-url.php');
                                const data = await res.json();
                                if (data.success && data.url) {
                                    window.location.href = data.url;
                                } else {
                                    alert('Failed to initialize Google Login');
                                }
                            } catch(err) {
                                console.error(err);
                                alert('Error connecting to authentication server');
                            }
                        }}
                    >
                        <img src="https://developers.google.com/identity/images/g-logo.png" alt="Google" style={{width: '20px', height: '20px'}} />
                        Continue with Google
                    </button>
                    
                    <div className="auth-footer">
                        Don't have an account? <Link to="/register">Create Account</Link>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default LoginPage;
