import React, { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import './AuthPages.css'; // Reusing Auth styles
import { FaLock, FaSave, FaExclamationCircle, FaCheckCircle, FaArrowLeft } from 'react-icons/fa';

const ResetPasswordPage = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const token = searchParams.get('token');

    const [formData, setFormData] = useState({
        password: '',
        confirmPassword: ''
    });
    const [status, setStatus] = useState('idle'); // idle, loading, success, error
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (!token) {
            setStatus('error');
            setMessage('Invalid or missing reset token.');
        }
    }, [token]);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (formData.password !== formData.confirmPassword) {
            setStatus('error');
            setMessage('Passwords do not match.');
            return;
        }

        if (formData.password.length < 8) {
            setStatus('error');
            setMessage('Password must be at least 8 characters long.');
            return;
        }

        setStatus('loading');
        setMessage('');

        try {
            const response = await fetch('/ajax/reset-password-json.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    token: token,
                    password: formData.password
                }),
            });

            const data = await response.json();

            if (data.success) {
                setStatus('success');
                setMessage(data.message);
                // Redirect after a few seconds? Or just let user click link.
            } else {
                setStatus('error');
                setMessage(data.message || 'Failed to reset password.');
            }
        } catch (error) {
            setStatus('error');
            setMessage('Network error. Please try again later.');
            console.error('Reset password error:', error);
        }
    };

    if (!token) {
        return (
            <div className="auth-page">
                <div className="container">
                    <div className="auth-container">
                        <div className="alert alert-error">
                            <FaExclamationCircle /> Invalid or missing reset token.
                        </div>
                        <div className="auth-footer">
                            <Link to="/login">Back to Login</Link>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="auth-page">
            <div className="container">
                <div className="auth-container">
                    <div className="auth-header">
                        <h1>Reset Password</h1>
                        <p>Enter your new password below</p>
                    </div>

                    {status === 'error' && (
                        <div className="alert alert-error">
                            <FaExclamationCircle /> {message}
                        </div>
                    )}

                    {status === 'success' ? (
                        <div className="alert alert-success">
                            <FaCheckCircle /> {message}
                            <div style={{ marginTop: '15px', textAlign: 'center' }}>
                                <Link to="/login" className="btn btn-primary" style={{ display: 'inline-block' }}>
                                    Go to Login
                                </Link>
                            </div>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label className="form-label">New Password</label>
                                <div className="input-icon">
                                    <FaLock className="icon" />
                                    <input
                                        type="password"
                                        name="password"
                                        className="form-control"
                                        placeholder="Enter new password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        required
                                        minLength={8}
                                        disabled={status === 'loading'}
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Confirm New Password</label>
                                <div className="input-icon">
                                    <FaLock className="icon" />
                                    <input
                                        type="password"
                                        name="confirmPassword"
                                        className="form-control"
                                        placeholder="Confirm new password"
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                        required
                                        minLength={8}
                                        disabled={status === 'loading'}
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="btn btn-primary btn-block"
                                disabled={status === 'loading'}
                            >
                                {status === 'loading' ? (
                                    <span>Updating...</span>
                                ) : (
                                    <>
                                        <FaSave /> Update Password
                                    </>
                                )}
                            </button>
                        </form>
                    )}

                    <div className="auth-footer">
                        <Link to="/login">Back to Login</Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ResetPasswordPage;
