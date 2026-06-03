import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import './ProductCard.css';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const inWishlist = isInWishlist(product._id);
  const price = product.discountPrice > 0 ? product.discountPrice : product.price;
  const hasDiscount = product.discountPrice > 0;

  const renderStars = (rating) => {
    return '★'.repeat(Math.floor(rating)) + '☆'.repeat(5 - Math.floor(rating));
  };

  return (
    <div className="product-card">
      <div className="product-img-wrap">
        <Link to={`/product/${product.slug || product._id}`}>
          <img
            src={product.images?.[0] || 'https://images.unsplash.com/photo-1490750967868-88df5691cc01?w=400'}
            alt={product.name}
            className="product-img"
            onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1490750967868-88df5691cc01?w=400'; }}
          />
        </Link>
        <button
          className={`wishlist-btn ${inWishlist ? 'active' : ''}`}
          onClick={() => toggleWishlist(product._id)}
          title={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          {inWishlist ? '❤️' : '🤍'}
        </button>
        {hasDiscount && (
          <span className="discount-badge">
            -{Math.round(((product.price - product.discountPrice) / product.price) * 100)}%
          </span>
        )}
        {product.stock === 0 && <div className="out-of-stock">Out of Stock</div>}
      </div>

      <div className="product-info">
        <span className="product-category">{product.category}</span>
        <Link to={`/product/${product.slug || product._id}`}>
          <h3 className="product-name">{product.name}</h3>
        </Link>
        <div className="product-rating">
          <span className="stars">{renderStars(product.rating)}</span>
          <span className="rating-count">({product.numReviews})</span>
        </div>
        <div className="product-price">
          <span className="price-current">₹{price}</span>
          {hasDiscount && <span className="price-original">₹{product.price}</span>}
        </div>
        <button
          className="btn btn-primary btn-full btn-sm add-cart-btn"
          onClick={() => addToCart(product._id)}
          disabled={product.stock === 0}
        >
          {product.stock === 0 ? 'Out of Stock' : '🛒 Add to Cart'}
        </button>
      </div>
    </div>
  );
}
