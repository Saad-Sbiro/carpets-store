import React from 'react';
import { Link } from 'react-router-dom';
import { FaHome, FaSearch } from 'react-icons/fa';

const NotFoundPage = () => {
    return (
        <div style={{
            minHeight: '70vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            padding: '40px 20px',
            background: '#f8f9fa'
        }}>
            <div style={{ maxWidth: '600px' }}>
                <h1 style={{
                    fontSize: '8rem',
                    fontWeight: '800',
                    color: '#d4a574',
                    marginBottom: '0',
                    lineHeight: '1'
                }}>404</h1>
                
                <h2 style={{
                    fontSize: '2rem',
                    color: '#333',
                    marginBottom: '20px'
                }}>Page Not Found</h2>
                
                <p style={{
                    fontSize: '1.1rem',
                    color: '#666',
                    marginBottom: '40px',
                    lineHeight: '1.6'
                }}>
                    The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
                </p>
                
                <Link to="/" className="btn btn-primary" style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '12px 30px',
                    fontSize: '1.1rem',
                    borderRadius: '30px',
                    background: '#d4a574',
                    color: 'white',
                    textDecoration: 'none',
                    fontWeight: '600',
                    boxShadow: '0 4px 15px rgba(212, 165, 116, 0.4)'
                }}>
                    <FaHome /> Back to Home
                </Link>
            </div>
        </div>
    );
};

export default NotFoundPage;
