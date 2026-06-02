import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer p-2">
      <div className="container footer-inner">
        <div className="footer-brand">
          <div className="footer-logo">🌸 Flower Shop</div>
          <p>Bringing nature's beauty to your doorstep. Fresh flowers for every occasion.</p>
          <div className="footer-social">
            <a href="#!">📘</a><a href="#!">📸</a><a href="#!">🐦</a>
          </div>
        </div>

        <div className="footer-links">
          <h4>Shop</h4>
          <Link to="/shop">All Flowers</Link>
          <Link to="/shop?category=Rose">Roses</Link>
          <Link to="/shop?category=Tulip">Tulips</Link>
          <Link to="/shop?category=Orchid">Orchids</Link>
          <Link to="/shop?occasion=Wedding">Wedding</Link>
        </div>

        <div className="footer-links">
          <h4>Account</h4>
          <Link to="/profile">My Profile</Link>
          <Link to="/orders">My Orders</Link>
          <Link to="/wishlist">Wishlist</Link>
          <Link to="/cart">Cart</Link>
        </div>

        <div className="footer-links">
          <h4>Contact</h4>
          <span>📍 123 Garden Lane, Ahmedabad</span>
          <span>📞 +91 99999 99999</span>
          <span>✉️ hello@flowershop.com</span>
          <span>🕐 Mon–Sat: 9AM–7PM</span>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="container">
          <p>© {new Date().getFullYear()} Flower Shop. Made with 🌸 and love.</p>
        </div>
      </div>
    </footer>
  );
}
