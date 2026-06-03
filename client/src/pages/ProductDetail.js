import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../utils/api';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './css/ProductDetail.css';
import ProductCard from '../components/common/ProductCard';

export default function ProductDetail() {
  const { slug } = useParams();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [activeImg, setActiveImg] = useState(0);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [submitting, setSubmitting] = useState(false);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const inWishlist = product ? isInWishlist(product._id) : false;
  const myReview = user ? reviews.find(r => r.user?._id === user._id) : null;

  useEffect(() => {
    setLoading(true);
    setProduct(null);
    setReviews([]);
    setRelatedProducts([]);
    const fetchAll = async () => {
      try {
        const { data: pData } = await api.get(`/products/${slug}`);
        const productData = pData.product;
        setProduct(productData);

        const [rRes, relatedRes] = await Promise.all([
          api.get(`/reviews/product/${productData._id}`),
          productData.category
            ? api.get('/products', { params: { category: productData.category, limit: 8 } })
            : Promise.resolve({ data: { products: [] } }),
        ]);

        setReviews(rRes.data.reviews);
        setRelatedProducts(
          (relatedRes.data.products || []).filter((item) => item._id !== productData._id).slice(0, 4)
        );
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, [slug]);

  const submitReview = async () => {
    if (!user) { toast.error('Please login to review'); return; }
    if (!reviewForm.comment.trim()) { toast.error('Please enter a review comment'); return; }
    setSubmitting(true);
    try {
      const { data } = await api.post('/reviews', { productId: product._id, ...reviewForm });
      setReviews(prev => {
        const existingIdx = prev.findIndex(r => r.user?._id === data.review.user?._id);
        if (existingIdx > -1) {
          const next = [...prev];
          next[existingIdx] = data.review;
          return next;
        }
        return [data.review, ...prev];
      });
      setReviewForm({ rating: 5, comment: '' });
      const msg = data.message || 'Review submitted';
      toast.success(msg);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  const deleteMyReview = async () => {
    if (!myReview) return;
    if (!window.confirm('Delete your review?')) return;

    try {
      await api.delete(`/reviews/${myReview._id}`);
      setReviews(prev => prev.filter(r => r._id !== myReview._id));
      toast.success('Review deleted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete review');
    }
  };

  useEffect(() => {
    if (myReview) {
      setReviewForm({ rating: myReview.rating, comment: myReview.comment || '' });
    }
  }, [myReview]);

  if (loading) return <div className="spinner" style={{ marginTop: 80 }} />;
  if (!product) return <div className="empty-state"><h3>Product not found</h3><Link to="/shop" className="btn btn-primary">Back to Shop</Link></div>;

  const price = product.discountPrice > 0 ? product.discountPrice : product.price;
  const hasDiscount = product.discountPrice > 0;

  return (
    <div className="page">
      <div className="container">
        <div className="breadcrumb">
          <Link to="/">Home</Link> › <Link to="/shop">Shop</Link> › <Link to={`/shop?category=${product.category}`}>{product.category}</Link> › {product.name}
        </div>

        <div className="product-detail-grid">
          {/* Images */}
          <div className="product-images">
            <div className="main-image">
              <img
                src={product.images?.[activeImg] || 'https://images.unsplash.com/photo-1548094990-c16ca90f1f0d?w=600'}
                alt={product.name}
                onError={e => { e.target.src = 'https://images.unsplash.com/photo-1548094990-c16ca90f1f0d?w=600'; }}
              />
            </div>
            {product.images?.length > 1 && (
              <div className="image-thumbnails">
                {product.images.map((img, i) => (
                  <img key={i} src={img} alt="" className={activeImg === i ? 'active' : ''} onClick={() => setActiveImg(i)} />
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="product-details">
            <span className="badge badge-primary">{product.category}</span>
            <h1 className="detail-name">{product.name}</h1>
            <div className="detail-rating">
              <span className="stars">{'★'.repeat(Math.floor(product.rating))}{'☆'.repeat(5 - Math.floor(product.rating))}</span>
              <span>{product.rating} ({product.numReviews} reviews)</span>
            </div>

            <div className="detail-price">
              <span className="price-big">₹{price}</span>
              {hasDiscount && <><span className="price-old">₹{product.price}</span><span className="badge badge-error">{Math.round(((product.price - product.discountPrice) / product.price) * 100)}% OFF</span></>}
            </div>

            <p className="detail-desc">{product.description}</p>

            <div className="detail-meta">
              {product.color && <div><strong>Color:</strong> {product.color}</div>}
              {product.occasion && <div><strong>Occasion:</strong> {product.occasion}</div>}
              <div><strong>Availability:</strong> <span style={{ color: product.stock > 0 ? 'var(--success)' : 'var(--error)' }}>{product.stock > 0 ? `In Stock (${product.stock})` : 'Out of Stock'}</span></div>
            </div>

            {product.stock > 0 && (
              <div className="qty-row">
                <div className="qty-control">
                  <button onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
                  <span>{qty}</span>
                  <button onClick={() => setQty(Math.min(product.stock, qty + 1))}>+</button>
                </div>
                <button className="btn btn-primary btn-lg" style={{ flex: 1 }} onClick={() => addToCart(product._id, qty)}>
                  🛒 Add to Cart
                </button>
                <button className={`wishlist-toggle ${inWishlist ? 'active' : ''}`} onClick={() => toggleWishlist(product._id)}>
                  {inWishlist ? '❤️' : '🤍'}
                </button>
              </div>
            )}

            <div className="detail-badges">
              <span>🚚 Free delivery on orders ₹500+</span>
              <span>🌿 100% Fresh guarantee</span>
              <span>📦 Easy returns</span>
            </div>
          </div>
        </div>

        {/* Reviews */}
        <div className="reviews-section">
          <h2 className="section-title">Customer Reviews</h2>

          {user && (
            <div className="review-form">
              <h4>{myReview ? 'Update Your Review' : 'Write a Review'}</h4>
              <div className="star-picker">
                {[1,2,3,4,5].map(s => (
                  <button key={s} className={`star-btn ${reviewForm.rating >= s ? 'filled' : ''}`} onClick={() => setReviewForm(f => ({ ...f, rating: s }))}>★</button>
                ))}
              </div>
              <textarea className="form-input" rows={3} placeholder="Share your experience..." value={reviewForm.comment} onChange={e => setReviewForm(f => ({ ...f, comment: e.target.value }))} />
              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn btn-primary" onClick={submitReview} disabled={submitting}>
                  {submitting ? 'Submitting...' : myReview ? 'Update Review' : 'Submit Review'}
                </button>
                {myReview && (
                  <button className="btn btn-danger" onClick={deleteMyReview}>
                    Delete
                  </button>
                )}
              </div>
            </div>
          )}

          {reviews.length === 0 ? (
            <div className="empty-state" style={{ padding: '40px 0' }}>
              <div className="icon">⭐</div>
              <h3>No reviews yet</h3>
              <p>Be the first to review this product</p>
            </div>
          ) : (
            <div className="reviews-list">
              {reviews.map(review => (
                <div key={review._id} className="review-card">
                  <div className="review-header">
                    <div className="reviewer-avatar">{review.user?.name?.charAt(0) || 'U'}</div>
                    <div>
                      <strong>{review.user?.name}</strong>
                      <div className="stars">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</div>
                    </div>
                    <span className="review-date">{new Date(review.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p className="review-comment">{review.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {relatedProducts.length > 0 && (
          <div style={{ marginTop: 36 }}>
            <h2 className="section-title">Related Products</h2>
            <div className="product-grid">
              {relatedProducts.map((item) => (
                <ProductCard key={item._id} product={item} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
