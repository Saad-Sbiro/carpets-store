import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './AuthPages.css';
import { FaEnvelope, FaPaperPlane, FaExclamationCircle, FaCheckCircle, FaArrowLeft } from 'react-icons/fa';

const ForgotPasswordPage = () => {
    const [email, setEmail] = useState('');
    const [status, setStatus] = useState('idle'); // idle, loading, success, error
    const [message, setMessage] = useState('');
    const [debugLink, setDebugLink] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus('loading');
        setMessage('');
        setDebugLink('');

        try {
            const formData = new FormData();
            formData.append('email', email);

            // Using fetch mostly or axois if configured globally. 
            // Using standard fetch logic or axios here.
            // Assuming the project uses axios based on package.json, but specific config might vary.
            // Let's use basic fetch to ensure compatibility with PHP endpoint we just made.
            
            const response = await fetch('/ajax/forgot-password-json.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email }),
            });

            const data = await response.json();

            if (data.success) {
                setStatus('success');
                setMessage(data.message);
                if (data.debug_link) {
                    setDebugLink(data.debug_link);
                }
            } else {
                setStatus('error');
                setMessage(data.message || 'Something went wrong. Please try again.');
            }
        } catch (error) {
            setStatus('error');
            setMessage('Network error. Please try again later.');
            console.error('Forgot password error:', error);
        }
    };

    return (
        <div className="auth-page">
            <div className="container">
                <div className="auth-container">
                    <div className="auth-header">
                        <h1>Forgot Password?</h1>
                        <p>Enter your email address and we'll send you a link to reset your password</p>
                    </div>

                    {status === 'error' && (
                        <div className="alert alert-error">
                            <FaExclamationCircle /> {message}
                        </div>
                    )}

                    {status === 'success' && (
                        <div className="alert alert-success">
                            <FaCheckCircle /> {message}
                            {debugLink && (
                                <div style={{ marginTop: '10px', fontSize: '12px', wordBreak: 'break-all' }}>
                                    <strong>Debug Link:</strong> <a href={debugLink}>{debugLink}</a>
                                </div>
                            )}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label className="form-label">Email Address</label>
                            <div className="input-icon">
                                <FaEnvelope className="icon" />
                                <input
                                    type="email"
                                    className="form-control"
                                    placeholder="your@email.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    disabled={status === 'loading' || status === 'success'}
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary btn-block"
                            disabled={status === 'loading' || status === 'success'}
                        >
                            {status === 'loading' ? (
                                <span>Sending...</span>
                            ) : (
                                <>
                                    <FaPaperPlane /> Send Reset Link
                                </>
                            )}
                        </button>
                    </form>

                    <div className="auth-footer">
                        Remember your password? <Link to="/login">Back to Login</Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ForgotPasswordPage;
