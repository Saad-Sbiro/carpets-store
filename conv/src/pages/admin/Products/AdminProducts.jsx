import React, { useState, useEffect } from 'react';
import { API_BASE_URL, getImagePath } from '../../../config';
import apiClient from '../../../api/client';
import { useNotification } from '../../../context/NotificationContext';

const AdminProducts = () => {
    const { success, error } = useNotification(); 
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    
    // Modal State
    const [showModal, setShowModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [formData, setFormData] = useState({
        product_name: '',
        category_id: '',
        price: '',
        sale_price: '',
        stock_quantity: 1,
        description: '',
        material: '',
        dimensions: '',
        color: '',
        is_active: true,
        is_featured: false,
        images: null
    });

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async (query = '') => {
        try {
            setLoading(true);
            const url = query 
                ? `/api/admin/products.php?q=${encodeURIComponent(query)}` 
                : `/api/admin/products.php`;
                
            const response = await apiClient.get(url);
            
            if (response.data.products) {
                setProducts(response.data.products);
                setCategories(response.data.categories || []);
            }
        } catch (err) {
            console.error('Error fetching products:', err);
            error('Failed to load products');
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        fetchProducts(searchTerm);
    };

    const handleDelete = async (id, force = false) => {
        if (!force && !window.confirm('Are you sure you want to delete this product?')) return;

        try {
            const url = force 
                ? `/api/admin/products.php?id=${id}&force=true`
                : `/api/admin/products.php?id=${id}`;

            const response = await apiClient.delete(url);

            if (response.data.success) {
                success(response.data.message);
                fetchProducts(searchTerm);
            } else {
                error(response.data.error || 'Failed to delete product');
            }
        } catch (err) {
            // Check if it's our specific confirmation error
            if (err.response && err.response.status === 409 && err.response.data.error_code === 'requires_confirmation') {
                if (window.confirm(err.response.data.message)) {
                    // Retry with force=true
                    handleDelete(id, true);
                }
            } else {
                error(err.response?.data?.error || 'Error deleting product');
            }
        }
    };

    const handleEdit = (product) => {
        setEditingProduct(product);
        setFormData({
            product_name: product.product_name,
            category_id: product.category_id,
            price: product.price,
            sale_price: product.sale_price || '',
            stock_quantity: product.stock_quantity,
            description: product.description || '',
            is_active: product.is_active == 1,
            is_featured: product.is_featured == 1,
            material: product.material || '',
            dimensions: product.dimensions || '',
            color: product.color || '',
            images: null // Reset image input
        });
        setShowModal(true);
    };

    const handleAdd = () => {
        setEditingProduct(null);
        setFormData({
            product_name: '',
            category_id: categories[0]?.category_id || '',
            price: '',
            sale_price: '',
            stock_quantity: 1,
            description: '',
            is_active: true,
            is_featured: false,
            images: null
        });
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        const formPayload = new FormData();
        if (editingProduct) formPayload.append('product_id', editingProduct.product_id);
        
        Object.keys(formData).forEach(key => {
            if (key === 'images') {
                if (formData.images) {
                    Array.from(formData.images).forEach((file) => {
                        formPayload.append('images[]', file);
                    });
                }
                return;
            }
            formPayload.append(key, formData[key]);
        });

        try {
            const response = await apiClient.post('/api/admin/products.php', formPayload);

            if (response.data.success) {
                success(response.data.message);
                setShowModal(false);
                fetchProducts(searchTerm);
            } else {
                error(response.data.error || 'Operation failed');
            }
        } catch (err) {
            console.error('Error saving product:', err);
            error('Error saving product');
        }
    };

    return (
        <div>
            <div className="admin-card-header" style={{ marginBottom: '20px' }}>
                <h3>Products</h3>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <form onSubmit={handleSearch} style={{ display: 'flex', gap: '5px' }}>
                        <input 
                            type="text" 
                            placeholder="Search..." 
                            className="form-control"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={{ padding: '8px 12px' }}
                        />
                        <button className="btn btn-secondary btn-sm">Search</button>
                    </form>
                    <button className="btn btn-primary btn-sm" onClick={handleAdd}>
                        <i className="fas fa-plus"></i> Add Product
                    </button>
                </div>
            </div>

            <div className="admin-card">
                {loading ? (
                    <div className="text-center p-4">Loading products...</div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Image</th>
                                    <th>Name</th>
                                    <th>Price</th>
                                    <th>Category</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {products.map(product => (
                                    <tr key={product.product_id}>
                                        <td>
                                            {product.image_url && (
                                                <img 
                                                    src={getImagePath(product.image_url)} 
                                                    alt={product.product_name} 
                                                    style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px' }}
                                                />
                                            )}
                                        </td>
                                        <td>{product.product_name}</td>
                                        <td>MAD {Number(product.price).toLocaleString()}</td>
                                        <td>{product.category_name}</td>
                                        <td>
                                            <span className={`badge ${product.is_active == 1 ? 'bg-success' : 'bg-secondary'}`} 
                                                  style={{ color: 'green', padding: '4px 8px', borderRadius: '4px', fontSize: '12px' }}>
                                                {product.is_active == 1 ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>
                                        <td>
                                            <button className="action-btn btn-edit" onClick={() => handleEdit(product)}>
                                                <i className="fas fa-edit"></i>
                                            </button>
                                            <button className="action-btn btn-delete" onClick={() => handleDelete(product.product_id)}>
                                                <i className="fas fa-trash"></i>
                                            </button>
                                        </td>
                                    </tr>
                                ))}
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
                        background: 'white', padding: '25px', borderRadius: '8px', width: '90%', maxWidth: '600px',
                        maxHeight: '90vh', overflowY: 'auto'
                    }}>
                        <h3>{editingProduct ? 'Edit Product' : 'Add Product'}</h3>
                        <form onSubmit={handleSubmit} style={{ marginTop: '20px' }}>
                            <div className="form-group mb-3">
                                <label className="form-label">Product Name</label>
                                <input 
                                    type="text" 
                                    className="form-control"
                                    required
                                    value={formData.product_name}
                                    onChange={e => setFormData({...formData, product_name: e.target.value})}
                                />
                            </div>
                            
                            <div className="row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
                                <div>
                                    <label className="form-label">Category</label>
                                    <select 
                                        className="form-control"
                                        required
                                        value={formData.category_id}
                                        onChange={e => setFormData({...formData, category_id: e.target.value})}
                                    >
                                        <option value="">Select Category</option>
                                        {categories.map(c => (
                                            <option key={c.category_id} value={c.category_id}>{c.category_name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="form-label">Price (MAD)</label>
                                    <input 
                                        type="number" 
                                        className="form-control"
                                        required
                                        value={formData.price}
                                        onChange={e => setFormData({...formData, price: e.target.value})}
                                    />
                                </div>
                            </div>

                                <div>
                                    <label className="form-label">SOLD Price (Optional)</label>
                                    <input 
                                        type="number" 
                                        className="form-control"
                                        value={formData.sale_price}
                                        onChange={e => setFormData({...formData, sale_price: e.target.value})}
                                    />
                                    {/* Stock defaulting to 1, hidden from UI */}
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

                            <div className="row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '15px', marginBottom: '15px' }}>
                                <div>
                                    <label className="form-label">Material (Optional)</label>
                                    <input 
                                        type="text" 
                                        className="form-control"
                                        placeholder="e.g., Wool, Cotton"
                                        value={formData.material}
                                        onChange={e => setFormData({...formData, material: e.target.value})}
                                    />
                                </div>
                                <div>
                                    <label className="form-label">Dimensions (Optional)</label>
                                    <input 
                                        type="text" 
                                        className="form-control"
                                        placeholder="e.g., 200x300 cm"
                                        value={formData.dimensions}
                                        onChange={e => setFormData({...formData, dimensions: e.target.value})}
                                    />
                                </div>
                                <div>
                                    <label className="form-label">Color (Optional)</label>
                                    <input 
                                        type="text" 
                                        className="form-control"
                                        placeholder="e.g., Red, Blue"
                                        value={formData.color}
                                        onChange={e => setFormData({...formData, color: e.target.value})}
                                    />
                                </div>
                            </div>

                            <div className="form-group mb-3">
                                <label className="form-label">Product Images</label>
                                <input 
                                    type="file" 
                                    className="form-control"
                                    accept="image/*"
                                    multiple
                                    onChange={e => setFormData({...formData, images: e.target.files})}
                                />
                                {editingProduct && !formData.images && (
                                    <small className="text-muted">Leave empty to keep current images</small>
                                )}
                            </div>

                            <div className="form-group mb-4">
                                <label style={{ marginRight: '15px' }}>
                                    <input 
                                        type="checkbox" 
                                        checked={formData.is_active}
                                        onChange={e => setFormData({...formData, is_active: e.target.checked})}
                                    /> Active
                                </label>
                                <label>
                                    <input 
                                        type="checkbox" 
                                        checked={formData.is_featured}
                                        onChange={e => setFormData({...formData, is_featured: e.target.checked})}
                                    /> Premium
                                </label>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary">Save Product</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminProducts;
