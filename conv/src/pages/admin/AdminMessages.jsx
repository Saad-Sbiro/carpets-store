import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from '../../config';

const AdminMessages = () => {
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchMessages();
    }, []);

    const fetchMessages = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/admin/messages.php`, {
                credentials: 'include'
            });
            const data = await response.json();
            if (data.messages) setMessages(data.messages);
        } catch (error) {
            console.error('Error fetching messages:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <h3 className="mb-4">Messages</h3>
            <div className="admin-card">
                {loading ? (
                    <div className="text-center p-4">Loading...</div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>From</th>
                                    <th>Subject</th>
                                    <th>Message</th>
                                    <th>Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {messages.length > 0 ? (
                                    messages.map((msg, i) => (
                                        <tr key={i}>
                                            <td>
                                                <div>{msg.name}</div>
                                                <small className="text-muted">{msg.email}</small>
                                            </td>
                                            <td>{msg.subject}</td>
                                            <td>{msg.message}</td>
                                            <td>{new Date(msg.created_at).toLocaleString()}</td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="4" className="text-center">No messages found</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminMessages;
