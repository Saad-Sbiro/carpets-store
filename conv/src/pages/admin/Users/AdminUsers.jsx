import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from '../../../config';

const AdminUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async (query = '') => {
        try {
            const url = query 
                ? `${API_BASE_URL}/admin/users.php?q=${encodeURIComponent(query)}` 
                : `${API_BASE_URL}/admin/users.php`;
            const response = await fetch(url, { credentials: 'include' });
            const data = await response.json();
            if (data.users) setUsers(data.users);
        } catch (error) {
            console.error('Error fetching users:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        fetchUsers(searchTerm);
    };

    return (
        <div>
            <div className="admin-card-header" style={{ marginBottom: '20px' }}>
                <h3>Customers</h3>
                <form onSubmit={handleSearch} style={{ display: 'flex', gap: '5px' }}>
                    <input 
                        type="text" 
                        placeholder="Name, Email..." 
                        className="form-control"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{ padding: '8px 12px' }}
                    />
                    <button className="btn btn-secondary btn-sm">Search</button>
                </form>
            </div>

            <div className="admin-card">
                {loading ? (
                    <div className="text-center p-4">Loading customers...</div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Phone</th>
                                    <th>Role</th>
                                    <th>Joined</th>
                                    <th>Last Login</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map(user => (
                                    <tr key={user.user_id}>
                                        <td>{user.full_name}</td>
                                        <td>{user.email}</td>
                                        <td>{user.phone || '-'}</td>
                                        <td>
                                            <span className={`badge ${user.user_type === 'admin' ? 'bg-primary' : 'bg-info'}`}
                                                  style={{ color: 'bleu', padding: '4px 8px', borderRadius: '4px', fontSize: '12px' }}>
                                                {user.user_type}
                                            </span>
                                        </td>
                                        <td>{new Date(user.created_at).toLocaleDateString()}</td>
                                        <td>{user.last_login ? new Date(user.last_login).toLocaleDateString() : 'Never'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminUsers;
