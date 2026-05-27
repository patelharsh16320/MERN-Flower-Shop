import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-brand">
          🌸 <span>Flower Shop</span>
        </Link>

        <div className={`navbar-links ${menuOpen ? 'open' : ''}`}>
          <Link to="/" className={isActive('/') ? 'active' : ''} onClick={() => setMenuOpen(false)}>Home</Link>
          <Link to="/shop" className={isActive('/shop') ? 'active' : ''} onClick={() => setMenuOpen(false)}>Shop</Link>
          {user && <Link to="/orders" className={isActive('/orders') ? 'active' : ''} onClick={() => setMenuOpen(false)}>Orders</Link>}
          {user && <Link to="/wishlist" className={isActive('/wishlist') ? 'active' : ''} onClick={() => setMenuOpen(false)}>Wishlist</Link>}
        </div>

        <div className="navbar-actions">
          <Link to="/cart" className="cart-btn">
            🛒
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </Link>

          {user ? (
            <div className="user-dropdown">
              <button className="user-btn" onClick={() => setDropdownOpen(!dropdownOpen)}>
                <div className="user-avatar">{user.name.charAt(0).toUpperCase()}</div>
                <span className="user-name">{user.name.split(' ')[0]}</span>
                <span>▾</span>
              </button>
              {dropdownOpen && (
                <div className="dropdown-menu" onMouseLeave={() => setDropdownOpen(false)}>
                  <Link to="/profile" onClick={() => setDropdownOpen(false)}>👤 My Profile</Link>
                  <Link to="/orders" onClick={() => setDropdownOpen(false)}>📦 My Orders</Link>
                  <Link to="/wishlist" onClick={() => setDropdownOpen(false)}>❤️ Wishlist</Link>
                  {user.role === 'admin' && <Link to="/admin" onClick={() => setDropdownOpen(false)}>⚙️ Admin Panel</Link>}
                  <div className="dropdown-divider" />
                  <button onClick={() => { logout(); setDropdownOpen(false); navigate('/'); }}>🚪 Logout</button>
                </div>
              )}
            </div>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="btn btn-outline btn-sm">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Sign Up</Link>
            </div>
          )}

          <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>
    </nav>
  );
}
