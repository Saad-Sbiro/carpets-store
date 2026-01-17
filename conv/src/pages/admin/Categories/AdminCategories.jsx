import React, { useState, useEffect } from 'react';
import { API_BASE_URL, getImagePath } from '../../../config';
import apiClient from '../../../api/client';
import { useNotification } from '../../../context/NotificationContext';

const AdminCategories = () => {
    const { success, error } = useNotification();
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // Modal State
    const [showModal, setShowModal] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [formData, setFormData] = useState({
        category_name: '',
        description: '',
        image: null
    });

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            setLoading(true);
            const response = await apiClient.get('/api/admin/categories.php');
            
            if (response.data.categories) {
                setCategories(response.data.categories);
            }
        } catch (err) {
            console.error('Error fetching categories:', err);
            error('Failed to load categories');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this category?')) return;

        try {
            const response = await apiClient.delete(`/api/admin/categories.php?id=${id}`);

            if (response.data.success) {
                success(response.data.message);
                fetchCategories();
            } else {
                error(response.data.error || 'Failed to delete category');
            }
        } catch (err) {
            error('Error deleting category');
        }
    };

    const handleEdit = (category) => {
        setEditingCategory(category);
        setFormData({
            category_name: category.category_name,
            description: category.description || '',
            image: null
        });
        setShowModal(true);
    };

    const handleAdd = () => {
        setEditingCategory(null);
        setFormData({
            category_name: '',
            description: '',
            image: null
        });
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        const formPayload = new FormData();
        // ... (existing code) ...
        if (editingCategory) formPayload.append('category_id', editingCategory.category_id);
        
        formPayload.append('category_name', formData.category_name);
        formPayload.append('description', formData.description);
        if (formData.image) formPayload.append('image', formData.image);

        try {
            const response = await apiClient.post('/api/admin/categories.php', formPayload);

            if (response.data.success) {
                success(response.data.message);
                setShowModal(false);
                fetchCategories();
            } else {
                error(response.data.error || 'Operation failed');
            }
        } catch (err) {
            console.error('Error saving category:', err);
            error('Error saving category');
        }
    };

    return (
        <div>
            <div className="admin-card-header" style={{ marginBottom: '20px' }}>
                <h3>Categories</h3>
                <button className="btn btn-primary btn-sm" onClick={handleAdd}>
                    <i className="fas fa-plus"></i> Add Category
                </button>
            </div>

            <div className="admin-card">
                {loading ? (
                    <div className="text-center p-4">Loading categories...</div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Image</th>
                                    <th>Name</th>
                                    <th>Slug</th>
                                    <th>Description</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {categories.map(cat => (
                                    <tr key={cat.category_id}>
                                        <td>
                                            {cat.image_url ? (
                                                <img 
                                                    src={getImagePath(cat.image_url)} 
                                                    alt={cat.category_name} 
                                                    style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px' }}
                                                />
                                            ) : (
                                                <div style={{ width: '40px', height: '40px', background: '#eee', borderRadius: '4px' }}></div>
                                            )}
                                        </td>
                                        <td>{cat.category_name}</td>
                                        <td>{cat.category_slug}</td>
                                        <td>{cat.description}</td>
                                        <td>
                                            <button className="action-btn btn-edit" onClick={() => handleEdit(cat)}>
                                                <i className="fas fa-edit"></i>
                                            </button>
                                            <button className="action-btn btn-delete" onClick={() => handleDelete(cat.category_id)}>
                                                <i className="fas fa-trash"></i>
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {categories.length === 0 && (
                                    <tr>
                                        <td colSpan="5" className="text-center">No categories found</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Modal */}
            {showModal && (
                <div className="modal-backdrop" style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
                }}>
                    <div className="modal-content" style={{
                        background: 'white', padding: '25px', borderRadius: '8px', width: '90%', maxWidth: '500px',
                        maxHeight: '90vh', overflowY: 'auto'
                    }}>
                        <h3>{editingCategory ? 'Edit Category' : 'Add Category'}</h3>
                        <form onSubmit={handleSubmit} style={{ marginTop: '20px' }}>
                            <div className="form-group mb-3">
                                <label className="form-label">Category Name</label>
                                <input 
                                    type="text" 
                                    className="form-control"
                                    required
                                    value={formData.category_name}
                                    onChange={e => setFormData({...formData, category_name: e.target.value})}
                                />
                            </div>
                            
                            <div className="form-group mb-3">
                                <label className="form-label">Description</label>
                                <textarea 
                                    className="form-control"
                                    rows="3"
                                    value={formData.description}
                                    onChange={e => setFormData({...formData, description: e.target.value})}
                                ></textarea>
                            </div>

                            <div className="form-group mb-3">
                                <label className="form-label">Category Image</label>
                                <input 
                                    type="file" 
                                    className="form-control"
                                    accept="image/*"
                                    onChange={e => setFormData({...formData, image: e.target.files[0]})}
                                />
                                {editingCategory && !formData.image && (
                                    <small className="text-muted">Leave empty to keep current image</small>
                                )}
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary">Save Category</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminCategories;
