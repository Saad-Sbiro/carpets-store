import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { FaGem, FaHandHoldingHeart, FaUsers } from 'react-icons/fa';
import './AboutPage.css';
import heroImage from '../assets/10.webp';

const AboutPage = () => {
  const [videos, setVideos] = useState([]);

  useEffect(() => {
    window.scrollTo(0, 0);
    
    // Fetch videos
    const fetchVideos = async () => {
        try {
            const response = await axios.get('/api/get-about-videos.php');
            if (response.data.success) {
                setVideos(response.data.videos);
            }
        } catch (error) {
            console.error('Failed to fetch videos', error);
        }
    };
    fetchVideos();
  }, []);

  return (
    <div className="about-page-wrapper">
      
      {/* Hero Section */}
      <div className="about-hero-section" style={{ backgroundImage: `url(${heroImage})` }}>
        <div className="about-hero-overlay"></div>
        <div className="about-hero-content">
          <h1 className="about-hero-title">The Art of Moroccan Weaving</h1>
          <p className="about-hero-subtitle">Preserving centuries of tradition in every knot.</p>
        </div>
      </div>

      <div className="container">
        
        {/* Brand/Logo Section */}
        <section className="about-logo-section">
          <img src="/logoc.png" alt="Carpet Brothers Logo" className="about-logo-img" />
          <div className="brand-story">
            <p>
              Welcome to <strong>Carpet Brothers</strong>. A journey that began with a passion for the authentic, 
              untouched beauty of Moroccan craftsmanship. We are more than just a store; we are curators of 
              heritage, bridging the gap between the skilled artisans of the Atlas Mountains and your home.
            </p>
          </div>
        </section>

        {/* Story Grid */}
        <section className="about-grid-container">
          <div className="about-text-content">
            <h2>Our Story</h2>
            <p>
              Born and raised in the heart of Morocco, we grew up surrounded by the rhythmic sounds of the loom 
              and the vibrant colors of hand-dyed wool. We watched our grandmothers weave stories into rugs—each 
              pattern a symbol of protection, fertility, or nature.
            </p>
            <p>
              Realizing that this ancient art form was being drowned out by mass production, we established 
              Carpet Brothers. Our mission is simple: to honor the artisan, preserve the technique, and bring 
              genuine, soulful designs to the world.
            </p>
            <p>
              Every carpet in our collection is handpicked. We travel directly to the source, ensuring fair 
              trade for the weavers and unmatched quality for our customers.
            </p>
          </div>
          <div className="about-image-wrapper">
             {/* Using existing asset or the new one if appropriate, falling back to aboutcar.jpeg for variety if 10.webp is hero */}
            <img src={heroImage} alt="Artisan Weaving" /> 
          </div>
        </section>

        {/* Videos Section - Dynamic */}
        {videos.length > 0 && (
            <section className="about-videos-section">
                <h2 className="videos-title">Our Story in Motion</h2>
                <div className="videos-grid">
                    {videos.map(video => (
                        <div key={video.id} className="video-card">
                            <div className="video-player-wrapper">
                                <video controls src={`/${video.video_path}`} preload="metadata" />
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        )}

        {/* Values Section */}
        <section className="values-container">
          <h2 className="values-title">Why Choose Us</h2>
          <div className="values-grid">
            
            <div className="value-card">
              <div className="value-icon"><FaGem /></div>
              <h3>Uncompromised Quality</h3>
              <p>We source only the finest natural wools and organic dyes. Each rug is inspected to ensure it meets our rigorous standards of excellence.</p>
            </div>

            <div className="value-card">
              <div className="value-icon"><FaHandHoldingHeart /></div>
              <h3>Authentic Craftsmanship</h3>
              <p>No factories, no machines. Just skilled hands and centuries of tradition passed down through generations of Berber artisans.</p>
            </div>

            <div className="value-card">
              <div className="value-icon"><FaUsers /></div>
              <h3>Supporting Artisans</h3>
              <p>We believe in fair trade. Your purchase directly supports the livelihoods of artisan families and their communities across Morocco.</p>
            </div>

          </div>
        </section>

        {/* CTA Section */}
        <section className="cta-section">
          <h2 className="cta-title">Bring a Piece of History Home</h2>
          <p style={{ opacity: 0.8, marginBottom: '20px' }}>Discover the perfect rug that tells your story.</p>
          <Link to="/products" className="cta-btn">
            Explore Collection
          </Link>
        </section>

      </div>
    </div>
  );
};

export default AboutPage;
