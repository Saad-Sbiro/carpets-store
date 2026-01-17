import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DomeGallery from '../components/DomeGallery';
import { getImagePath } from '../config';
import './HomePage.css';

// Import images from src/assets
import img1 from '../assets/1.webp';
import img2 from '../assets/2.webp';
import img3 from '../assets/3.webp';
import img4 from '../assets/4.webp';
import img5 from '../assets/5.webp';
import img6 from '../assets/6.webp';
import img7 from '../assets/7.webp';
import img8 from '../assets/8.webp';
import img9 from '../assets/9.webp';
import img10 from '../assets/10.webp';
import img12 from '../assets/12.webp';

const carpetImages = [img1, img2, img3, img4, img5, img6, img7, img8, img9, img10, img12];

const HomePage = () => {
    const [heroSlides, setHeroSlides] = useState([]);
    const [categories, setCategories] = useState([]);
    const [activeSlide, setActiveSlide] = useState(0);
    const [loading, setLoading] = useState(true);

    const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth <= 768);
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useEffect(() => {
        const fetchHomeData = async () => {
            try {
                const response = await fetch('/get-home-data.php');
                const data = await response.json();
                
                if (data.success) {
                    setHeroSlides(data.hero_slides);
                    setCategories(data.categories);
                }
            } catch (error) {
                console.error('Failed to load home data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchHomeData();
    }, []);

    // Auto-advance slider
    useEffect(() => {
        if (heroSlides.length <= 1) return;

        const interval = setInterval(() => {
            setActiveSlide((prev) => (prev + 1) % heroSlides.length);
        }, 5000);

        return () => clearInterval(interval);
    }, [heroSlides.length]);

    const nextSlide = () => {
        setActiveSlide((prev) => (prev + 1) % heroSlides.length);
    };

    const prevSlide = () => {
        setActiveSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
    };


    if (loading) {
        return <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading...</div>;
    }

    return (
        <div className="home-page">
            {/* Hero Section with DomeGallery */}
            <section className="hero-section" style={{ height: '65vh', overflow: 'hidden', position: 'relative' }}>
                <DomeGallery
                    minRadius={650}
                    maxVerticalRotationDeg={20}
                    segments={isMobile ? 26 : 28}
                    fit={0.5}
                    dragDampening={0}
                    grayscale={false}
                    overlayBlurColor="#F5F5DC"
                    autoRotate={true}
                    autoRotateSpeed={0.035}
                    images={carpetImages.map((src, i) => ({
                        src,
                        alt: `Carpet ${i + 1}`
                    }))} 
                />
                
                {/* Overlay content on top of DomeGallery */}
                {/* Overlay content removed as requested */}
            </section>

            {/* Features Section */}
            <section className="features-section">
                <div className="container">
                    <div className="features-grid">
                        <div className="feature-card">
                            <div className="feature-icon">
                                <i className="fas fa-hands"></i>
                            </div>
                            <h3>Handcrafted Quality</h3>
                            <p>Each carpet is meticulously handwoven by skilled Moroccan artisans</p>
                        </div>
                        <div className="feature-card">
                            <div className="feature-icon">
                                <i className="fas fa-certificate"></i>
                            </div>
                            <h3>100% Authentic</h3>
                            <p>Genuine Moroccan carpets with certificates of authenticity</p>
                        </div>
                        <div className="feature-card">
                            <div className="feature-icon">
                                <i className="fas fa-shipping-fast"></i>
                            </div>
                            <h3>Worldwide Shipping</h3>
                            <p>Safe and secure delivery to your doorstep anywhere in the world</p>
                        </div>
                        <div className="feature-card">
                            <div className="feature-icon">
                                <i className="fas fa-shield-alt"></i>
                            </div>
                            <h3>Secure Payment</h3>
                            <p>Protected transactions with multiple payment options</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Categories Section */}
            <section className="categories-section">
                <div className="container">
                    <div className="section-header">
                        <h2 className="section-title">Shop by Category</h2>
                        <p className="section-subtitle">Explore our diverse collection of authentic Moroccan carpets</p>
                    </div>
                    <div className="categories-grid">
                        {categories.map((category) => (
                            <Link 
                                key={category.category_id} 
                                to={`/products?category=${category.category_slug}`} 
                                className="category-card"
                            >
                                <div 
                                    className="category-image" 
                                    style={{backgroundImage: `url('${getImagePath(category.image_url) || 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=600'}')`}}
                                >
                                    <div className="category-overlay"></div>
                                </div>
                                <div className="category-info">
                                    <h3>{category.category_name}</h3>
                                    <p>{category.description}</p>
                                    <span className="category-link">View Collection <i className="fas fa-arrow-right"></i></span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* About Preview Section */}
            <section className="about-preview">
                <div className="container">
                    <div className="about-content">
                        <div className="about-image">
                            <img src={getImagePath('logoc.png')} alt="Moroccan Artisan Weaving" />
                            {/* Note: In React, assets referenced this way need to be handled carefuly. 
                                Ideally, we should import them or ensure /assets is proxy. 
                                Our vite proxy handles /assets -> localhost/local_carpets/assets, so this should work! 
                             */}
                        </div>
                        <div className="about-text">
                            <h2>Preserving Ancient Traditions</h2>
                            <p>For generations, Moroccan women have been weaving stories into carpets, passing down techniques from mother to daughter. Each carpet is a unique work of art, featuring symbols and patterns that tell tales of Berber heritage, daily life, and spiritual beliefs.</p>
                            <p>When you purchase from us, you're not just buying a carpet - you're supporting artisan communities, preserving cultural heritage, and bringing a piece of authentic Morocco into your home.</p>
                            <Link to="/about" className="btn btn-outline">Learn Our Story</Link>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default HomePage;
