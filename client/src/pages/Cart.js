import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import './css/Cart.css';

export default function Cart() {
  const { cart, cartTotal, updateItem, removeItem, clearCart, saveForLater, moveToCart, removeSavedItem } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const items = cart?.items || [];
  const savedItems = cart?.savedItems || [];
  const shipping = cartTotal > 500 ? 0 : 50;
  const tax = Math.round(cartTotal * 0.05);
  const total = cartTotal + shipping + tax;

  if (items.length === 0 && savedItems.length === 0) {
    return (
      <div className="page">
        <div className="container">
          <div className="empty-state">
            <div className="icon">🛒</div>
            <h3>Your cart is empty</h3>
            <p>Looks like you haven't added any flowers yet!</p>
            <Link to="/shop" className="btn btn-primary btn-lg" style={{ marginTop: 16 }}>🌸 Start Shopping</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <h1 className="section-title">🛒 Your Cart</h1>
          <button className="btn btn-ghost btn-sm" onClick={clearCart}>Clear All</button>
        </div>

        <div className="cart-layout">
          <div className="cart-items">
            {items.map(item => {
              const product = item.product;
              if (!product) return null;
              const price = product.discountPrice > 0 ? product.discountPrice : product.price;
              return (
                <div key={item._id} className="cart-item">
                  <img
                    src={product.images?.[0] || 'https://images.unsplash.com/photo-1548094990-c16ca90f1f0d?w=100'}
                    alt={product.name}
                    className="cart-item-img"
                    onError={e => { e.target.src = 'https://images.unsplash.com/photo-1548094990-c16ca90f1f0d?w=100'; }}
                  />
                  <div className="cart-item-info">
                    <Link to={`/product/${product.slug || product._id}`} className="cart-item-name">{product.name}</Link>
                    <div className="qty-control">
                      <button onClick={() => updateItem(item._id, item.quantity - 1)}>−</button>
                      <span>{item.quantity}</span>
                      <button onClick={() => updateItem(item._id, item.quantity + 1)}>+</button>
                    </div>
                  </div>
                  <div className="cart-item-subtotal">₹{price * item.quantity}</div>
                  <button className="btn btn-outline btn-sm" onClick={() => saveForLater(product._id)} title="Save for later">Save</button>
                  <button className="cart-remove-btn" onClick={() => removeItem(product._id)} title="Remove">✕</button>
                </div>
              );
            })}

            {savedItems.length > 0 && (
              <div className="card" style={{ padding: 20, marginTop: 20 }}>
                <h3 style={{ marginBottom: 12 }}>Saved For Later</h3>
                {savedItems.map((item) => {
                  const product = item.product;
                  if (!product) return null;
                  const price = product.discountPrice > 0 ? product.discountPrice : product.price;
                  return (
                    <div key={item._id} className="cart-item" style={{ marginBottom: 10 }}>
                      <img
                        src={product.images?.[0] || 'https://images.unsplash.com/photo-1548094990-c16ca90f1f0d?w=100'}
                        alt={product.name}
                        className="cart-item-img"
                        onError={e => { e.target.src = 'https://images.unsplash.com/photo-1548094990-c16ca90f1f0d?w=100'; }}
                      />
                      <div className="cart-item-info">
                        <Link to={`/product/${product.slug || product._id}`} className="cart-item-name">{product.name}</Link>
                        <span className="cart-item-category">{product.category}</span>
                        <div className="cart-item-price">₹{price} each</div>
                      </div>
                      <div className="cart-item-qty">
                        <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>Qty: {item.quantity}</span>
                      </div>
                      <div className="cart-item-subtotal">₹{price * item.quantity}</div>
                      <button className="btn btn-primary btn-sm" onClick={() => moveToCart(product._id)}>Move to Cart</button>
                      <button className="cart-remove-btn" onClick={() => removeSavedItem(product._id)} title="Remove">✕</button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="cart-summary">
            <h3>Order Summary</h3>
            <div className="summary-row"><span>Subtotal</span><span>₹{cartTotal}</span></div>
            <div className="summary-row"><span>Shipping</span><span>{shipping === 0 ? <span style={{ color: 'var(--success)' }}>FREE</span> : `₹${shipping}`}</span></div>
            <div className="summary-row"><span>Tax (5%)</span><span>₹{tax}</span></div>
            {shipping > 0 && <div className="free-shipping-hint">Add ₹{500 - cartTotal} more for free shipping!</div>}
            <div className="summary-divider" />
            <div className="summary-row total-row"><span>Total</span><span>₹{total}</span></div>

            {user ? (
              <button className="btn btn-primary btn-full btn-lg" onClick={() => navigate('/checkout')}>
                Proceed to Checkout →
              </button>
            ) : (
              <Link to="/login" className="btn btn-primary btn-full btn-lg">Login to Checkout</Link>
            )}
            <Link to="/shop" className="btn btn-ghost btn-full" style={{ marginTop: 8 }}>← Continue Shopping</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
