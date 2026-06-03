import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import './css/Checkout.css';

export default function Checkout() {
  const { cart, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);

  const defaultAddr = user?.addresses?.find(a => a.isDefault) || user?.addresses?.[0];
  const [address, setAddress] = useState({
    street: defaultAddr?.street || '',
    city: defaultAddr?.city || '',
    state: defaultAddr?.state || '',
    zipCode: defaultAddr?.zipCode || '',
    country: defaultAddr?.country || 'India',
  });
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [notes, setNotes] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [couponInfo, setCouponInfo] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);

  const items = cart?.items || [];
  const shipping = cartTotal > 500 ? 0 : 50;
  const tax = Math.round(cartTotal * 0.05);
  const discount = couponInfo?.discountAmount || 0;
  const total = Math.max(0, cartTotal + shipping + tax - discount);

  const applyCoupon = async () => {
    if (!couponCode.trim()) {
      toast.error('Enter a coupon code');
      return;
    }

    setCouponLoading(true);
    try {
      const { data } = await api.post('/coupons/validate', {
        code: couponCode,
        amount: cartTotal,
      });
      setCouponInfo(data);
      toast.success(`Coupon applied! You saved Rs. ${data.discountAmount}`);
    } catch (err) {
      setCouponInfo(null);
      toast.error(err.response?.data?.message || 'Invalid coupon');
    } finally {
      setCouponLoading(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (!address.street || !address.city || !address.state || !address.zipCode) {
      toast.error('Please fill all address fields');
      return;
    }
    setLoading(true);
    try {
      const orderItems = items.map(item => ({
        product: item.product._id,
        name: item.product.name,
        image: item.product.images?.[0],
        price: item.product.discountPrice > 0 ? item.product.discountPrice : item.product.price,
        quantity: item.quantity,
      }));
      const { data } = await api.post('/orders', {
        orderItems,
        shippingAddress: address,
        paymentMethod,
        notes,
        couponCode: couponInfo?.coupon?.code || '',
      });
      await clearCart();
      toast.success('Order placed successfully! 🌸');
      navigate(`/order-success/${data.order._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="container">
        <h1 className="section-title" style={{ marginBottom: 28 }}>Checkout</h1>

        <div className="checkout-steps">
          <div className={`step ${step >= 1 ? 'active' : ''}`}><span>1</span> Shipping</div>
          <div className="step-line" />
          <div className={`step ${step >= 2 ? 'active' : ''}`}><span>2</span> Payment</div>
          <div className="step-line" />
          <div className={`step ${step >= 3 ? 'active' : ''}`}><span>3</span> Review</div>
        </div>

        <div className="checkout-layout">
          <div className="checkout-form">
            {step === 1 && (
              <div className="checkout-card">
                <h3>🏠 Shipping Address</h3>
                {user?.addresses?.length > 0 && (
                  <div className="saved-addresses">
                    <p className="form-label">Saved Addresses</p>
                    {user.addresses.map(addr => (
                      <label key={addr._id} className="addr-option">
                        <input type="radio" name="savedAddr" onChange={() => setAddress({ street: addr.street, city: addr.city, state: addr.state, zipCode: addr.zipCode, country: addr.country })} />
                        <span>{addr.street}, {addr.city}, {addr.state} {addr.zipCode}</span>
                        {addr.isDefault && <span className="badge badge-primary">Default</span>}
                      </label>
                    ))}
                  </div>
                )}
                <div className="form-group">
                  <label className="form-label">Street Address *</label>
                  <input className="form-input" placeholder="123 Garden Lane" value={address.street} onChange={e => setAddress(a => ({ ...a, street: e.target.value }))} />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">City *</label>
                    <input className="form-input" placeholder="City" value={address.city} onChange={e => setAddress(a => ({ ...a, city: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">State *</label>
                    <input className="form-input" placeholder="State" value={address.state} onChange={e => setAddress(a => ({ ...a, state: e.target.value }))} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">ZIP Code *</label>
                    <input className="form-input" placeholder="380001" value={address.zipCode} onChange={e => setAddress(a => ({ ...a, zipCode: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Country</label>
                    <input className="form-input" value={address.country} onChange={e => setAddress(a => ({ ...a, country: e.target.value }))} />
                  </div>
                </div>
                <button className="btn btn-primary" onClick={() => setStep(2)}>Continue to Payment →</button>
              </div>
            )}

            {step === 2 && (
              <div className="checkout-card">
                <h3>💳 Payment Method</h3>
                <div className="payment-options">
                  {[
                    { value: 'COD', label: 'Cash on Delivery', icon: '💵' },
                    { value: 'UPI', label: 'UPI Payment', icon: '📱' },
                    { value: 'Card', label: 'Credit / Debit Card', icon: '💳' },
                    { value: 'NetBanking', label: 'Net Banking', icon: '🏦' },
                  ].map(pm => (
                    <label key={pm.value} className={`payment-option ${paymentMethod === pm.value ? 'selected' : ''}`}>
                      <input type="radio" name="payment" value={pm.value} checked={paymentMethod === pm.value} onChange={() => setPaymentMethod(pm.value)} />
                      <span className="pay-icon">{pm.icon}</span>
                      <span>{pm.label}</span>
                    </label>
                  ))}
                </div>
                <div className="form-group">
                  <label className="form-label">Order Notes (optional)</label>
                  <textarea className="form-input" rows={3} placeholder="Any special instructions..." value={notes} onChange={e => setNotes(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Coupon Code</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input className="form-input" placeholder="Enter coupon code" value={couponCode} onChange={e => setCouponCode(e.target.value.toUpperCase())} />
                    <button className="btn btn-outline" type="button" onClick={applyCoupon} disabled={couponLoading}>
                      {couponLoading ? 'Applying...' : 'Apply'}
                    </button>
                  </div>
                  {couponInfo?.coupon?.code && (
                    <p style={{ marginTop: 8, fontSize: 13, color: 'var(--success)' }}>
                      Applied {couponInfo.coupon.code}: -Rs. {couponInfo.discountAmount}
                    </p>
                  )}
                </div>
                <div style={{ display: 'flex', gap: 12 }}>
                  <button className="btn btn-outline" onClick={() => setStep(1)}>← Back</button>
                  <button className="btn btn-primary" onClick={() => setStep(3)}>Review Order →</button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="checkout-card">
                <h3>📋 Review Order</h3>
                <div className="review-section">
                  <h4>Shipping to</h4>
                  <p>{address.street}, {address.city}, {address.state} {address.zipCode}, {address.country}</p>
                </div>
                <div className="review-section">
                  <h4>Payment</h4>
                  <p>{paymentMethod}</p>
                </div>
                <div className="review-items">
                  {items.map(item => {
                    const p = item.product;
                    const price = p.discountPrice > 0 ? p.discountPrice : p.price;
                    return (
                      <div key={item._id} className="review-item">
                        <img src={p.images?.[0] || ''} alt={p.name} onError={e => { e.target.src = 'https://images.unsplash.com/photo-1548094990-c16ca90f1f0d?w=60'; }} />
                        <span className="review-item-name">{p.name}</span>
                        <span className="review-item-qty">× {item.quantity}</span>
                        <span className="review-item-price">₹{price * item.quantity}</span>
                      </div>
                    );
                  })}
                </div>
                <div style={{ display: 'flex', gap: 12 }}>
                  <button className="btn btn-outline" onClick={() => setStep(2)}>← Back</button>
                  <button className="btn btn-primary btn-lg" style={{ flex: 1 }} onClick={handlePlaceOrder} disabled={loading}>
                    {loading ? 'Placing Order...' : `Place Order • ₹${total}`}
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="checkout-summary">
            <h3>Order Summary</h3>
            {items.map(item => {
              const p = item.product;
              const price = p?.discountPrice > 0 ? p?.discountPrice : p?.price;
              return (
                <div key={item._id} className="summary-item">
                  <span className="summary-item-name">{p?.name} × {item.quantity}</span>
                  <span>₹{price * item.quantity}</span>
                </div>
              );
            })}
            <div className="summary-divider" />
            <div className="summary-row"><span>Subtotal</span><span>₹{cartTotal}</span></div>
            <div className="summary-row"><span>Shipping</span><span>{shipping === 0 ? <span style={{ color: 'var(--success)' }}>FREE</span> : `₹${shipping}`}</span></div>
            <div className="summary-row"><span>Tax (5%)</span><span>₹{tax}</span></div>
            {discount > 0 && <div className="summary-row"><span>Coupon Discount</span><span style={{ color: 'var(--success)' }}>-₹{discount}</span></div>}
            <div className="summary-divider" />
            <div className="summary-row total-row"><span>Total</span><span>₹{total}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
