import React from 'react';
import './MaintenancePage.css';
import { FaTools } from 'react-icons/fa';

const MaintenancePage = () => {
    return (
        <div className="maintenance-body">
            <div className="bg-decoration">
                <div className="floating-shape shape-1"></div>
                <div className="floating-shape shape-2"></div>
                <div className="floating-shape shape-3"></div>
                <div className="floating-shape shape-4"></div>
            </div>

            <div className="maintenance-wrapper">
                <div className="maintenance-container">
                    <div className="maintenance-logo-wrapper">
                        <div className="maintenance-logo">
                            <FaTools size={60} color="white" />
                        </div>
                    </div>

                    <h1 className="maintenance-title">
                        We're Upgrading <span className="emoji">🚀</span>
                    </h1>

                    <h2 className="maintenance-subtitle">
                        Sit Tight! We're Making Things Better
                    </h2>

                    <p className="maintenance-description">
                        We are currently performing scheduled maintenance to improve your experience. 
                        We apologize for any inconvenience and will be back shortly with new features and improvements.
                    </p>

                    <div className="loading-animation">
                        <div className="dots" style={{ display: 'flex', justifyContent: 'center', gap: '15px' }}>
                            <div className="dot" style={{ width: '16px', height: '16px', background: 'linear-gradient(135deg, #6366f1, #f472b6)', borderRadius: '50%', animation: 'bounce 1.4s ease-in-out infinite' }}></div>
                            <div className="dot" style={{ width: '16px', height: '16px', background: 'linear-gradient(135deg, #6366f1, #f472b6)', borderRadius: '50%', animation: 'bounce 1.4s ease-in-out infinite 0.2s' }}></div>
                            <div className="dot" style={{ width: '16px', height: '16px', background: 'linear-gradient(135deg, #6366f1, #f472b6)', borderRadius: '50%', animation: 'bounce 1.4s ease-in-out infinite 0.4s' }}></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MaintenancePage;
