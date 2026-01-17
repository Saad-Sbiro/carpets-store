import React from 'react';
import { useParams, Link } from 'react-router-dom';

const OrderConfirmationPage = () => {
    const { orderId } = useParams();

    return (
        <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>
            <div style={{ 
                background: '#f8fff8', 
                border: '1px solid #d4edda', 
                borderRadius: '8px', 
                padding: '40px',
                maxWidth: '600px',
                margin: '0 auto'
            }}>
                <i className="fas fa-check-circle" style={{ fontSize: '4rem', color: '#28a745', marginBottom: '20px' }}></i>
                <h1 style={{ color: '#155724', marginBottom: '10px' }}>Order Placed Successfully!</h1>
                <p style={{ fontSize: '1.2rem', color: '#555', marginBottom: '30px' }}>
                    Thank you for your purchase. Your order #{orderId} has been received.
                </p>
                <div style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
                    <Link to="/products" className="btn btn-primary">Continue Shopping</Link>
                    <Link to="/account" className="btn btn-secondary">View My Orders</Link>
                </div>
            </div>
        </div>
    );
};

export default OrderConfirmationPage;
