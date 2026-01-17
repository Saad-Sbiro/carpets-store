import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useNotification } from '../context/NotificationContext';
import { wishlistAPI } from '../api';
import { 
    FaEye, FaRegHeart, FaHeart, FaShoppingCart, FaFilter, 
    FaTimes, FaRedo, FaSearch, FaChevronLeft, FaChevronRight,
    FaRulerCombined, FaStar
} from 'react-icons/fa';
import './ProductsPage.css';

const ProductsPage = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const { addToCart } = useCart();
    const { success, error: showError } = useNotification();

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState({ current_page: 1, total_pages: 1 });
    const [filtersData, setFiltersData] = useState({ categories: [], colors: [], materials: [] });
    const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

    // Filters state
    const category = searchParams.get('category') || '';
    const search = searchParams.get('search') || '';
    const minPrice = searchParams.get('min_price') || '';
    const maxPrice = searchParams.get('max_price') || '';
    const sort = searchParams.get('sort') || 'newest';
    const color = searchParams.get('color') || '';
    const material = searchParams.get('material') || '';
    const page = parseInt(searchParams.get('page')) || 1;

    useEffect(() => {
        fetchProducts();
        window.scrollTo(0, 0);
    }, [category, search, minPrice, maxPrice, sort, color, material, page]);

    const fetchProducts = async () => {
        setLoading(true);
        try {
            // Build Query String
            const query = new URLSearchParams({
                category,
                search,
                min_price: minPrice,
                max_price: maxPrice,
                sort,
                color,
                material,
                page
            }).toString();

            const response = await fetch(`/get-products-list.php?${query}`);
            const data = await response.json();

            if (data.success) {
                setProducts(data.products);
                setPagination(data.pagination);
                setFiltersData(data.filters);
            }
        } catch (err) {
            console.error('Failed to load products', err);
        } finally {
            setLoading(false);
        }
    };

    const updateFilter = (key, value) => {
        // Create newSearchParams explicitly
        const newSearchParams = new URLSearchParams(searchParams);
        
        if (value) {
            newSearchParams.set(key, value);
        } else {
            newSearchParams.delete(key);
        }
        
        // Reset to page 1 on filter change
        if (key !== 'page') {
            newSearchParams.set('page', 1);
        }

        setSearchParams(newSearchParams);
    };

    const handleAddToCart = async (productId) => {
        const result = await addToCart(productId, 1);
        if (result.success) {
            success('Added to cart!');
        } else {
            showError(result.message || 'Failed to add');
        }
    };

    const toggleWishlist = async (productId) => {
        // Note: Logic requires checking if user is logged in (handled by API or UI state)
        // For simplicity reusing basic structure; ideal state needs 'isWishlisted' or auth context.
        // Assuming user is aware this button might fail if not logged in
        try {
            const res = await wishlistAPI.toggle(productId);
            // We'd parse the response but for now simply:
            success('Wishlist updated');
        } catch (err) {
            // If 401, error message
            showError('Please login to use wishlist');
        }
    };

    // Helper for images
    const getImagePath = (path, width = 600) => {
        if (!path) return `https://placehold.co/${width}x${Math.round(width*1.5)}?text=No+Image`;
        if (path.startsWith('http')) {
            // Optimize Unsplash images if possible
            if (path.includes('unsplash.com')) {
                return path.replace(/w=\d+/, `w=${width}`).replace(/q=\d+/, 'q=80');
            }
            return path;
        }
        return `/${path.replace(/^\//, '')}`;
    };

    // Helper to format price
    const formatPrice = (price) => {
        return parseFloat(price).toFixed(2) + ' MAD';
    };

    return (
        <div className="products-page-wrapper">
            <div className={`page-header`} style={{padding: '20px 0', minHeight: 'auto'}}>
                <div className="container">
                    <div className="breadcrumb" style={{margin: 0}}>
                        <Link to="/">Home</Link>
                        <span>/</span>
                        <span>Shop</span>
                        {category && (
                            <>
                                <span>/</span>
                                <span>{filtersData.categories.find(c => c.category_slug === category)?.category_name}</span>
                            </>
                        )}
                    </div>
                </div>
            </div>

            <section className="products-page">
                <div className="container">
                    <div className="products-container">
                        {/* Sidebar Filters - Hidden by default, toggleable */}
                        <aside className={`filters-sidebar ${mobileFiltersOpen ? 'active' : ''}`}>
                             {/* Close button */}
                             <button 
                                onClick={() => setMobileFiltersOpen(false)} 
                                className="filter-close-btn"
                                aria-label="Close filters"
                             >
                                 <FaTimes />
                             </button>

                            <div className="filter-form">
                                {/* Categories */}
                                <div className="filter-section">
                                    <h3 className="filter-title">Categories</h3>
                                    {filtersData.categories.map((cat) => (
                                        <div className="filter-option" key={cat.category_slug}>
                                            <label>
                                                <input 
                                                    type="radio" 
                                                    name="category" 
                                                    checked={category === cat.category_slug}
                                                    onChange={() => updateFilter('category', cat.category_slug)}
                                                />
                                                {cat.category_name}
                                            </label>
                                        </div>
                                    ))}
                                    {category && (
                                        <div className="filter-option">
                                            <button 
                                                className="btn-link"
                                                onClick={() => updateFilter('category', '')}
                                                style={{color: '#d4a574', border: 'none', background: 'none', cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center', gap: '5px'}}
                                            >
                                                <FaTimes /> Clear Category
                                            </button>
                                        </div>
                                    )}
                                </div>

                                {/* Price Range */}
                                <div className="filter-section">
                                    <h3 className="filter-title">Price Range (MAD)</h3>
                                    <div className="price-inputs">
                                        <input 
                                            type="number" 
                                            placeholder="Min" 
                                            value={minPrice} 
                                            onChange={(e) => updateFilter('min_price', e.target.value)}
                                        />
                                        <input 
                                            type="number" 
                                            placeholder="Max" 
                                            value={maxPrice} 
                                            onChange={(e) => updateFilter('max_price', e.target.value)}
                                        />
                                    </div>
                                </div>

                                {/* Colors */}
                                {filtersData.colors.length > 0 && (
                                    <div className="filter-section">
                                        <h3 className="filter-title">Color</h3>
                                        {filtersData.colors.map(c => (
                                            <div className="filter-option" key={c}>
                                                <label>
                                                    <input 
                                                        type="radio" 
                                                        name="color"
                                                        checked={color === c}
                                                        onChange={() => updateFilter('color', c)}
                                                    />
                                                    {c}
                                                </label>
                                            </div>
                                        ))}
                                        {color && <button onClick={() => updateFilter('color', '')} style={{border:'none', background:'none', color:'#d4a574', cursor:'pointer'}}>Clear</button>}
                                    </div>
                                )}

                                {/* Materials */}
                                {filtersData.materials.length > 0 && (
                                    <div className="filter-section">
                                        <h3 className="filter-title">Material</h3>
                                        {filtersData.materials.map(m => (
                                            <div className="filter-option" key={m}>
                                                <label>
                                                    <input 
                                                        type="radio" 
                                                        name="material"
                                                        checked={material === m}
                                                        onChange={() => updateFilter('material', m)}
                                                    />
                                                    {m}
                                                </label>
                                            </div>
                                        ))}
                                         {material && <button onClick={() => updateFilter('material', '')} style={{border:'none', background:'none', color:'#d4a574', cursor:'pointer'}}>Clear</button>}
                                    </div>
                                )}

                                <button 
                                    className="btn btn-outline" 
                                    style={{width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'}}
                                    onClick={() => setSearchParams({})}
                                >
                                    <FaRedo /> Reset Filters
                                </button>
                            </div>
                        </aside>

                        {/* Main Content */}
                        <div className="products-main">
                            <div className="products-toolbar">
                                <div className="toolbar-left">
                                    <button 
                                        className="btn-filter" 
                                        onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
                                    >
                                        <FaFilter /> Filters
                                    </button>
                                    <div className="results-count">
                                        {pagination.total_products} products
                                    </div>
                                </div>
                                <div className="toolbar-right">
                                    <label htmlFor="sortSelect" className="sort-label">Sort:</label>
                                    <select 
                                        id="sortSelect" 
                                        className="sort-select"
                                        value={sort}
                                        onChange={(e) => updateFilter('sort', e.target.value)}
                                    >
                                        <option value="newest">Newest First</option>
                                        <option value="price_low">Price: Low to High</option>
                                        <option value="price_high">Price: High to Low</option>
                                        <option value="name">Name: A-Z</option>
                                        <option value="popular">Most Popular</option>
                                    </select>
                                </div>
                            </div>

                            {loading ? (
                                <div className="products-loader-container">
                                    <div className="premium-loader"></div>
                                    <p>Discovering Artisan Treasures...</p>
                                </div>
                            ) : products.length === 0 ? (
                                <div className="no-products">
                                    <FaSearch style={{fontSize: '64px', color: '#ddd', marginBottom: '20px'}}/>
                                    <h3>No products found</h3>
                                    <p>Try adjusting your filters or search terms</p>
                                    <button className="btn btn-primary" style={{marginTop: '20px'}} onClick={() => setSearchParams({})}>
                                        View All Products
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <div className="products-grid">
                                        {products.map(product => (
                                            <div className="product-card" key={product.product_id}>
                                                <div className="product-image">
                                                    <Link to={`/product/${product.product_id}`}>
                                                        <img src={getImagePath(product.image_url, 400)} alt={product.product_name} />
                                                    </Link>
                                                    <div className="product-badges">
                                                        {product.stock_quantity <= 0 ? (
                                                            <span className="badge badge-sold-out">SOLD OUT</span>
                                                        ) : (
                                                            <>
                                                                {product.is_featured == 1 && <span className="badge badge-featured">Premium</span>}
                                                                {product.sale_price && <span className="badge badge-sale">Sale</span>}
                                                            </>
                                                        )}
                                                    </div>
                                                    <div className="product-overlay">
                                                        <Link to={`/product/${product.product_id}`} className="btn-icon" title="View Details">
                                                            <FaEye />
                                                        </Link>
                                                        <button 
                                                            className="btn-icon add-wishlist" 
                                                            onClick={() => toggleWishlist(product.product_id)}
                                                            title="Add to Wishlist"
                                                        >
                                                            <FaRegHeart />
                                                        </button>
                                                    </div>
                                                </div>
                                                <div className="product-info" style={{paddingBottom: '20px'}}>
                                                    <span className="product-category">{product.category_name}</span>
                                                    <h3 className="product-title">
                                                        <Link to={`/product/${product.product_id}`}>{product.product_name}</Link>
                                                    </h3>
                                                    <p className="product-description">{product.description?.substring(0, 80)}...</p>
                                                    
                                                    <div className="product-footer">
                                                        <div className="product-price">
                                                            {product.sale_price ? (
                                                                <>
                                                                    <span className="price-sale" style={{color: '#dc3545', marginRight: '5px'}}>{formatPrice(product.sale_price)}</span>
                                                                    <span className="price-original" style={{textDecoration: 'line-through', color: '#999', fontSize: '13px'}}>{formatPrice(product.price)}</span>
                                                                </>
                                                            ) : (
                                                                <span>{formatPrice(product.price)}</span>
                                                            )}
                                                        </div>
                                                        
                                                        <div className="product-actions" style={{display: 'flex', alignItems: 'center'}}>
                                                            {product.stock_quantity > 0 ? (
                                                                <button 
                                                                    className="btn btn-primary btn-add-cart"
                                                                    onClick={() => handleAddToCart(product.product_id)}
                                                                    style={{display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px', fontSize: '13px'}}
                                                                >
                                                                    <FaShoppingCart /> Add
                                                                </button>
                                                            ) : (
                                                                <div className="product-rating" style={{display: 'flex', gap: '2px', color: '#ffc107', fontSize: '14px'}}>
                                                                    {[...Array(5)].map((_, i) => (
                                                                        <FaStar key={i} style={{ opacity: i < Math.round(product.avg_rating || 0) ? 1 : 0.3 }} />
                                                                    ))}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Pagination */}
                                    {pagination.total_pages > 1 && (
                                        <div className="pagination">
                                            {pagination.current_page > 1 && (
                                                <button onClick={() => updateFilter('page', pagination.current_page - 1)} style={{display: 'flex', alignItems: 'center', gap: '5px'}}>
                                                    <FaChevronLeft /> Previous
                                                </button>
                                            )}
                                            
                                            {[...Array(pagination.total_pages)].map((_, i) => {
                                                const p = i + 1;
                                                // Simple logic to show a few pages around current
                                                if (p === 1 || p === pagination.total_pages || (p >= pagination.current_page - 1 && p <= pagination.current_page + 1)) {
                                                    return (
                                                        <button 
                                                            key={p} 
                                                            className={p === pagination.current_page ? 'active' : ''}
                                                            onClick={() => updateFilter('page', p)}
                                                        >
                                                            {p}
                                                        </button>
                                                    );
                                                }
                                                return null;
                                            })}

                                            {pagination.current_page < pagination.total_pages && (
                                                <button onClick={() => updateFilter('page', pagination.current_page + 1)} style={{display: 'flex', alignItems: 'center', gap: '5px'}}>
                                                    Next <FaChevronRight />
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default ProductsPage;
