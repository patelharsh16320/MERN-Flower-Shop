import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import ProductCard from '../components/common/ProductCard';
import './css/Home.css';

const CATEGORIES = [
  { name: 'Rose', emoji: '🌹', color: '#ff6b8a' },
  { name: 'Tulip', emoji: '🌷', color: '#ff8fab' },
  { name: 'Lily', emoji: '⚜️', color: '#a8dadc' },
  { name: 'Sunflower', emoji: '🌻', color: '#ffd166' },
  { name: 'Orchid', emoji: '🌸', color: '#b5838d' },
  { name: 'Lavender', emoji: '💜', color: '#9b72cf' },
  { name: 'Bouquet', emoji: '💐', color: '#e07a5f' },
  { name: 'Exotic', emoji: '🌺', color: '#f4a261' },
];

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const { data } = await api.get('/products/featured');
        setFeatured(data.products);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  return (
    <div className="home">
      {/* Hero */}
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-text">
            <p className="hero-tag">🌸 Nature's Finest Collection</p>
            <h1 className="hero-title">
              Fresh Flowers <br />
              <span>For Every Moment</span>
            </h1>
            <p className="hero-desc">
              Handpicked bouquets and arrangements delivered to your doorstep. Express love, celebrate milestones, and brighten every day.
            </p>
            <div className="hero-actions">
              <Link to="/shop" className="btn btn-primary btn-lg">Shop Now 🌸</Link>
              <Link to="/shop?occasion=Wedding" className="btn btn-outline btn-lg">Wedding Collection</Link>
            </div>
            <div className="hero-stats">
              <div className="stat"><strong>500+</strong><span>Flower Varieties</span></div>
              <div className="stat-div" />
              <div className="stat"><strong>10k+</strong><span>Happy Customers</span></div>
              <div className="stat-div" />
              <div className="stat"><strong>Same Day</strong><span>Delivery</span></div>
            </div>
          </div>
          <div className="hero-image">
            <div className="hero-img-wrap">
              <img src="https://images.unsplash.com/photo-1548094990-c16ca90f1f0d?w=600" alt="Beautiful flowers" />
            </div>
            <div className="hero-float-card">
              <span>🌹</span>
              <div>
                <strong>Fresh Roses</strong>
                <p>Starting ₹199</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="section">
        <div className="container">
          <h2 className="section-title text-center">Shop by Category</h2>
          <p className="section-subtitle text-center">Explore our wide selection of fresh flowers</p>
          <div className="categories-grid">
            {CATEGORIES.map(cat => (
              <Link key={cat.name} to={`/shop?category=${cat.name}`} className="category-card" style={{ '--cat-color': cat.color }}>
                <span className="cat-emoji">{cat.emoji}</span>
                <span>{cat.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="section featured-section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Featured Flowers</h2>
              <p className="section-subtitle">Our most loved arrangements</p>
            </div>
            <Link to="/shop" className="btn btn-outline">View All →</Link>
          </div>
          {loading ? (
            <div className="spinner" />
          ) : (
            <div className="product-grid">
              {featured.map(product => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Occasion Banners */}
      <section className="section">
        <div className="container">
          <h2 className="section-title text-center">Shop by Occasion</h2>
          <p className="section-subtitle text-center">The perfect flowers for every celebration</p>
          <div className="occasion-grid">
            {[
              { name: 'Valentine\'s Day', icon: '💝', color: '#ffe0e6', path: 'Valentine' },
              { name: 'Weddings', icon: '💍', color: '#e8f4e8', path: 'Wedding' },
              { name: 'Birthdays', icon: '🎂', color: '#fff3e0', path: 'Birthday' },
              { name: 'Anniversaries', icon: '🥂', color: '#f3e8ff', path: 'Anniversary' },
            ].map(occ => (
              <Link key={occ.name} to={`/shop?occasion=${occ.path}`} className="occasion-card" style={{ background: occ.color }}>
                <span className="occ-icon">{occ.icon}</span>
                <strong>{occ.name}</strong>
                <span>Shop Now →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="section features-section">
        <div className="container">
          <div className="features-grid">
            {[
              { icon: '🚚', title: 'Free Delivery', desc: 'On orders above ₹500' },
              { icon: '🌿', title: 'Fresh Guarantee', desc: '100% fresh flowers or money back' },
              { icon: '📦', title: 'Easy Returns', desc: 'Hassle-free returns within 24hrs' },
              { icon: '💳', title: 'Secure Payment', desc: 'Multiple safe payment options' },
            ].map(f => (
              <div key={f.title} className="feature-card">
                <span className="feature-icon">{f.icon}</span>
                <h4>{f.title}</h4>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
