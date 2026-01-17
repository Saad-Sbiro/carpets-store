import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext'; // To auto login possibly
import { useNotification } from '../context/NotificationContext';
import apiClient from '../api/client'; // Use client to call register endpoint
import { FaUser, FaAt, FaPhone, FaEnvelope, FaLock, FaUserPlus } from 'react-icons/fa';
import './AuthPages.css';

const RegisterPage = () => {
    // We can use AuthContext to check login status
    // But registration is separate call usually
    // However, after registration we usually auto-login.
    // AuthContext *could* update user state if we manually set it, but simplest is to redirect to login or checkAuth.
    // Actually, checkAuth() in context can update state!
    const { checkAuth } = useAuth();
    const { success, error: showError } = useNotification();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        full_name: '',
        username: '',
        phone: '',
        email: '',
        password: '',
        confirm_password: '',
        terms: false
    });
    const [submitting, setSubmitting] = useState(false);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (formData.password !== formData.confirm_password) {
            showError('Passwords do not match');
            return;
        }

        if (!formData.terms) {
            showError('Please agree to the Terms & Conditions');
            return;
        }

        setSubmitting(true);
        
        try {
            const apiFormData = new FormData();
            Object.keys(formData).forEach(key => {
                if (key !== 'terms') apiFormData.append(key, formData[key]);
            });

            const response = await apiClient.post('/ajax/register-json.php', apiFormData);
            
            console.log('Registration Response:', response); // DEBUG LOG

            if (response.data.success) {
                success('Account created successfully!');
                await checkAuth(); // Update global auth state
                navigate('/account'); // Navigate to account page
            } else {
                showError(response.data.message || 'Registration failed');
            }
        } catch (err) {
            showError('An error occurred during registration');
            console.error(err);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <section className="auth-page">
            <div className="container">
                <div className="auth-container register">
                    <div className="auth-header">
                        <h1>Create Account</h1>
                        <p>Join us to start shopping authentic Moroccan carpets</p>
                    </div>
                    
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label className="form-label">Full Name <span style={{color: '#dc3545'}}>*</span></label>
                            <div className="input-icon">
                                <FaUser />
                                <input 
                                    type="text" 
                                    name="full_name" 
                                    className="form-control" 
                                    placeholder="John Doe" 
                                    value={formData.full_name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>
                        
                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">Username <span style={{color: '#dc3545'}}>*</span></label>
                                <div className="input-icon">
                                    <FaAt />
                                    <input 
                                        type="text" 
                                        name="username" 
                                        className="form-control" 
                                        placeholder="johndoe" 
                                        value={formData.username}
                                        onChange={handleChange}
                                        required 
                                        minLength="3"
                                    />
                                </div>
                            </div>
                            
                            <div className="form-group">
                                <label className="form-label">Phone</label>
                                <div className="input-icon">
                                    <FaPhone />
                                    <input 
                                        type="tel" 
                                        name="phone" 
                                        className="form-control" 
                                        placeholder="+212 600 000000" 
                                        value={formData.phone}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>
                        </div>
                        
                        <div className="form-group">
                            <label className="form-label">Email Address <span style={{color: '#dc3545'}}>*</span></label>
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
                            <label className="form-label">Password <span style={{color: '#dc3545'}}>*</span></label>
                            <div className="input-icon">
                                <FaLock />
                                <input 
                                    type="password" 
                                    name="password" 
                                    className="form-control" 
                                    placeholder="Minimum 6 characters" 
                                    value={formData.password}
                                    onChange={handleChange}
                                    required 
                                    minLength="6"
                                />
                            </div>
                        </div>
                        
                        <div className="form-group">
                            <label className="form-label">Confirm Password <span style={{color: '#dc3545'}}>*</span></label>
                            <div className="input-icon">
                                <FaLock />
                                <input 
                                    type="password" 
                                    name="confirm_password" 
                                    className="form-control" 
                                    placeholder="Re-enter your password" 
                                    value={formData.confirm_password}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>
                        
                        <div className="form-options">
                            <label className="checkbox-label" style={{alignItems: 'flex-start'}}>
                                <input 
                                    type="checkbox" 
                                    name="terms"
                                    checked={formData.terms}
                                    onChange={handleChange}
                                    style={{marginTop: '4px'}}
                                    required
                                />
                                <span style={{fontSize: '13px', lineHeight: '1.5'}}>
                                    I agree to the <a href="#" style={{color: '#d4a574'}}>Terms & Conditions</a> and <a href="#" style={{color: '#d4a574'}}>Privacy Policy</a>
                                </span>
                            </label>
                        </div>
                        
                        <button type="submit" className="btn btn-primary" style={{width: '100%'}} disabled={submitting}>
                            {submitting ? 'Creating Account...' : <><FaUserPlus /> Create Account</>}
                        </button>
                    </form>
                    
                    <div className="divider">
                        <span>OR</span>
                    </div>
                    
                    <a href="#" className="btn-google" onClick={(e) => {e.preventDefault(); alert("Google Auth requires backend configuration");}}>
                        <img src="https://developers.google.com/identity/images/g-logo.png" alt="Google" style={{width: '20px', height: '20px'}} />
                        Continue with Google
                    </a>
                    
                    <div className="auth-footer">
                        Already have an account? <Link to="/login">Login</Link>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default RegisterPage;
