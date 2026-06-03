import React from 'react';
import { Link } from 'react-router-dom';
import { useWishlist } from '../../context/WishlistContext';
import { useCart } from '../../context/CartContext';
import './css/Wishlist.css';

export default function Wishlist() {
  const { wishlist, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const products = wishlist?.products || [];

  const renderStars = (r) => '★'.repeat(Math.floor(r)) + '☆'.repeat(5 - Math.floor(r));

  const moveToCart = async (productId) => {
    await addToCart(productId);
    await toggleWishlist(productId);
  };

  return (
    <div className="page">
      <div className="container">
        <h1 className="section-title" style={{ marginBottom: 28 }}>❤️ My Wishlist</h1>

        {products.length === 0 ? (
          <div className="empty-state">
            <div className="icon">🤍</div>
            <h3>Your wishlist is empty</h3>
            <p>Save flowers you love by clicking the heart icon!</p>
            <Link to="/shop" className="btn btn-primary" style={{ marginTop: 16 }}>Browse Flowers 🌸</Link>
          </div>
        ) : (
          <div className="product-grid">
            {products.map(product => {
              if (!product?._id) return null;
              const price = product.discountPrice > 0 ? product.discountPrice : product.price;
              return (
                <div key={product._id} className="wishlist-product-card">
                  <div className="wishlist-img-wrap">
                    <Link to={`/product/${product.slug || product._id}`}> || 'https://images.unsplash.com/photo-1548094990-c16ca90f1f0d?w=400'} alt={product.name} onError={e => { e.target.src = 'https://images.unsplash.com/photo-1548094990-c16ca90f1f0d?w=400'; }} />
                    </Link>
                    <button className="remove-wish-btn" onClick={() => toggleWishlist(product._id)} title="Remove from wishlist">❤️</button>
                  </div>
                  <div className="wishlist-info">
                    <span className="product-category">{product.category}</span>
                    <Link to={`/product/${product.slug || product._id}`}><h3 className="product-name">{product.name}</h3></Link>
                    <div className="product-rating">
                      <span className="stars">{renderStars(product.rating)}</span>
                      <span className="rating-count">({product.numReviews})</span>
                    </div>
                    <div className="product-price">
                      <span className="price-current">₹{price}</span>
                      {product.discountPrice > 0 && <span className="price-original">₹{product.price}</span>}
                    </div>
                    <button
                      className="btn btn-primary btn-full btn-sm"
                      onClick={() => moveToCart(product._id)}
                      disabled={product.stock === 0}
                    >
                      {product.stock === 0 ? 'Out of Stock' : '🛒 Move to Cart'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
