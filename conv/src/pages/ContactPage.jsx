import React, { useState } from 'react';
import { useNotification } from '../context/NotificationContext';
import apiClient from '../api/client';
import './Pages.css';

const ContactPage = () => {
    const { success, error } = useNotification();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            const response = await apiClient.post('/api/submit-contact.php', formData);
            if (response.data.success) {
                success('Thank you for contacting us! We will get back to you soon.');
                setFormData({
                    name: '',
                    email: '',
                    phone: '',
                    subject: '',
                    message: ''
                });
            } else {
                error(response.data.message || 'Failed to send message');
            }
        } catch (err) {
            console.error('Contact form error:', err);
            error('An error occurred. Please try again later.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="contact-page container">
            <div className="page-header-minimal">
                <h1>Get In Touch</h1>
                <p className="lead" style={{ display: 'none' }}>We&apos;d love to hear from you.</p>
            </div>

            <div className="contact-hero">
                <h1>Get In Touch</h1>
                <p>We&apos;d love to hear from you. Send us a message and we&apos;ll respond as soon as possible.</p>
            </div>

            <div className="contact-grid">
                {/* Contact Info */}
                <div className="contact-info-card">
                    <h2 style={{ marginBottom: '30px', fontSize: '1.8rem', color: 'var(--text-dark)' }}>Contact Information</h2>

                    <div className="contact-item">
                        <div className="contact-icon">
                            <i className="fas fa-map-marker-alt"></i>
                        </div>
                        <div className="contact-details">
                            <h3>Visit Us</h3>
                            <p>HAY CHNINAT, RUE ARGAN<br />Souss Massa, Morocco</p>
                        </div>
                    </div>

                    <div className="contact-item">
                        <div className="contact-icon">
                            <i className="fab fa-whatsapp"></i>
                        </div>
                        <div className="contact-details">
                            <h3>WhatsApp Us</h3>
                            <p>+212 639-446355</p>
                        </div>
                    </div>

                    <div className="contact-item">
                        <div className="contact-icon">
                            <i className="fas fa-envelope"></i>
                        </div>
                        <div className="contact-details">
                            <h3>Email Us</h3>
                            <p>battahhoussin4@gmail.com</p>
                        </div>
                    </div>

                    <div className="contact-item">
                        <div className="contact-icon">
                            <i className="fab fa-instagram"></i>
                        </div>
                        <div className="contact-details">
                            <h3>Follow Us</h3>
                            <p>@carpet_brothers</p>
                        </div>
                    </div>

                    <div style={{ marginTop: '40px' }}>
                        <iframe 
                            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1771539.0644140642!2d-9.47069613135304!3d29.86319998120115!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xdb121acee2d99f7%3A0x90a0b08173783fdb!2sSouss-Massa!5e0!3m2!1sfr!2sma!4v1760973593902!5m2!1sfr!2sma"
                            width="100%"
                            height="250"
                            style={{ border: 0, borderRadius: '8px' }}
                            allowFullScreen=""
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                            title="Map"
                        ></iframe>
                    </div>
                </div>

                {/* Contact Form */}
                <div className="contact-form-card">
                    <h2 style={{ marginBottom: '30px', fontSize: '1.8rem', color: 'var(--text-dark)' }}>Send Us a Message</h2>
                    <form onSubmit={handleSubmit}>
                        <div className="form-group mb-3">
                            <label className="form-label" style={{ fontWeight: 600, marginBottom: '8px', display: 'block' }}>Your Name *</label>
                            <input 
                                type="text" 
                                name="name" 
                                className="form-control" 
                                required 
                                value={formData.name}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="form-group mb-3">
                            <label className="form-label" style={{ fontWeight: 600, marginBottom: '8px', display: 'block' }}>Email Address *</label>
                            <input 
                                type="email" 
                                name="email" 
                                className="form-control" 
                                required 
                                value={formData.email}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="form-group mb-3">
                            <label className="form-label" style={{ fontWeight: 600, marginBottom: '8px', display: 'block' }}>Phone Number</label>
                            <input 
                                type="tel" 
                                name="phone" 
                                className="form-control" 
                                value={formData.phone}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="form-group mb-3">
                            <label className="form-label" style={{ fontWeight: 600, marginBottom: '8px', display: 'block' }}>Subject *</label>
                            <input 
                                type="text" 
                                name="subject" 
                                className="form-control" 
                                required 
                                value={formData.subject}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="form-group mb-4">
                            <label className="form-label" style={{ fontWeight: 600, marginBottom: '8px', display: 'block' }}>Message *</label>
                            <textarea 
                                name="message" 
                                className="form-control" 
                                rows="5" 
                                required
                                value={formData.message}
                                onChange={handleChange}
                            ></textarea>
                        </div>

                        <button type="submit" className="btn btn-primary w-100" style={{ padding: '15px', fontSize: '1.1rem' }} disabled={isSubmitting}>
                            {isSubmitting ? 'Sending...' : 'Send Message'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default ContactPage;
