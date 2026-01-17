import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { FaUser, FaCog, FaSignOutAlt, FaHeart, FaShoppingCart, FaBars, FaTimes } from 'react-icons/fa';
import './Header.css';
import StaggeredMenu from './StaggeredMenu';

const Header = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  // Define menu items for StaggeredMenu
  const menuItems = [
    { label: 'Home', ariaLabel: 'Go to home page', link: '/' },
    { label: 'Products', ariaLabel: 'View our products', link: '/products' },
    { label: 'Custom Order', ariaLabel: 'Request a custom order', link: '/custom-order' },
    { label: 'About', ariaLabel: 'Learn about us', link: '/about' },
    { label: 'Contact', ariaLabel: 'Get in touch', link: '/contact' }
  ];

  if (isAuthenticated) {
    menuItems.push(
      { label: 'My Account', ariaLabel: 'Account Settings', link: '/account' },
      { label: `Wishlist (${cartCount})`, ariaLabel: 'View Wishlist', link: '/wishlist' },
      // Custom item for logout that handles action instead of link
      { 
          label: 'Logout', 
          ariaLabel: 'Logout', 
          link: '#', 
          onClick: handleLogout 
      }
    );
  } else {
    menuItems.push({ label: 'Login / Register', ariaLabel: 'Login or Register', link: '/login' });
  }

  const socialItems = [
    { label: 'Instagram', link: 'https://instagram.com' },
    { label: 'Facebook', link: 'https://facebook.com' }
  ];

  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          {/* Logo */}
          <Link to="/" className="logo">
            <img src="/logoc.png" alt="Carpet Brothers" style={{ height: '80px', width: 'auto' }} />
          </Link>

          {/* Desktop Navigation */}
          <nav className="nav-menu desktop-only">
            <Link to="/">Home</Link>
            <Link to="/products">Products</Link>
            <Link to="/custom-order">Custom Order</Link>
            <Link to="/about">About</Link>
            <Link to="/contact">Contact</Link>
          </nav>

          {/* Header Icons (Desktop) */}
          <div className="header-icons desktop-only">
              {isAuthenticated ? (
                <>
                  <Link to="/account" className="header-icon" title="My Account">
                    <FaUser />
                  </Link>
                  {user?.user_type === 'admin' && (
                    <Link to="/admin" className="header-icon" title="Admin">
                      <FaCog />
                    </Link>
                  )}
                  <button onClick={handleLogout} className="header-icon" title="Logout">
                    <FaSignOutAlt />
                  </button>
                </>
              ) : (
                <Link to="/login" className="header-icon" title="Login">
                  <FaUser />
                </Link>
              )}
              
              <Link to="/wishlist" className="header-icon" title="Wishlist">
                <FaHeart />
              </Link>

            <Link to="/cart" className="header-icon cart-icon" title="Cart">
              <FaShoppingCart />
              {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
            </Link>
          </div>

          {/* Staggered Menu (Mobile) */}
          <div className="mobile-menu-wrapper">
             <StaggeredMenu
                items={menuItems}
                socialItems={socialItems}
                logoUrl="/logoc.png"
                accentColor="#d4a574"
                menuButtonColor="#333"
                openMenuButtonColor="#333"
                isFixed={true}
                displayItemNumbering={false}
             />
             
             {/* Mobile Cart Icon (Always visible outside menu if needed, or rely on menu) */}
             {/* Usually users want cart accessible. StaggeredMenu covers the screen.
                 We can leave a cart icon next to the menu toggle if requested, 
                 but StaggeredMenu toggle is built-in. 
                 Let's position the StaggeredMenu absolutely over the header area for the toggle?
                 Actually StaggeredMenu has its own header and toggle. 
                 We might need to adjust layout to let StaggeredMenu's toggle sit where the old toggle was.
             */}
          </div>

        </div>
      </div>
    </header>
  );
};

export default Header;
