import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const STATUS_STEPS = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];
const STATUS_BADGE = { pending: 'badge-warning', confirmed: 'badge-info', processing: 'badge-info', shipped: 'badge-info', delivered: 'badge-success', cancelled: 'badge-error' };

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [cancelReason, setCancelReason] = useState('');

  useEffect(() => {
    api.get(`/orders/${id}`).then(({ data }) => setOrder(data.order)).catch(console.error).finally(() => setLoading(false));
  }, [id]);

  const cancelOrder = async () => {
    const reason = window.prompt('Please enter cancellation reason (minimum 5 characters):', cancelReason);
    if (reason === null) return;
    if (reason.trim().length < 5) {
      toast.error('Please enter at least 5 characters');
      return;
    }

    if (!window.confirm('Cancel this order?')) return;

    setCancelling(true);
    try {
      const { data } = await api.put(`/orders/${id}/cancel`, { reason: reason.trim() });
      setOrder(data.order);
      setCancelReason(reason.trim());
      toast.success('Order cancelled');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <div className="spinner" style={{ marginTop: 80 }} />;
  if (!order) return <div className="empty-state"><h3>Order not found</h3><Link to="/orders" className="btn btn-primary">Back to Orders</Link></div>;

  const currentStep = order.orderStatus === 'cancelled' ? -1 : STATUS_STEPS.indexOf(order.orderStatus);

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 860 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
          <Link to="/orders" className="btn btn-ghost">← Back to Orders</Link>
          <h1 className="section-title" style={{ margin: 0 }}>Order Details</h1>
          {['pending', 'confirmed'].includes(order.orderStatus) && (
            <button className="btn btn-danger btn-sm" onClick={cancelOrder} disabled={cancelling}>{cancelling ? 'Cancelling...' : 'Cancel Order'}</button>
          )}
        </div>

        <div style={{ display: 'grid', gap: 20 }}>
          {/* Status */}
          <div className="card" style={{ padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Order ID</div>
                <div style={{ fontWeight: 700, fontSize: 16 }}>#{order._id?.slice(-8).toUpperCase()}</div>
              </div>
              <span className={`badge ${STATUS_BADGE[order.orderStatus]}`} style={{ fontSize: 13 }}>
                {order.orderStatus.charAt(0).toUpperCase() + order.orderStatus.slice(1)}
              </span>
            </div>

            {order.orderStatus !== 'cancelled' && (
              <div className="order-tracker">
                {STATUS_STEPS.map((step, i) => (
                  <React.Fragment key={step}>
                    <div className={`track-step ${i <= currentStep ? 'done' : ''} ${i === currentStep ? 'current' : ''}`}>
                      <div className="track-dot">{i <= currentStep ? '✓' : i + 1}</div>
                      <span>{step.charAt(0).toUpperCase() + step.slice(1)}</span>
                    </div>
                    {i < STATUS_STEPS.length - 1 && <div className={`track-line ${i < currentStep ? 'done' : ''}`} />}
                  </React.Fragment>
                ))}
              </div>
            )}

            {order.trackingNumber && order.orderStatus !== 'cancelled' && (
              <div style={{ marginTop: 14, fontSize: 14 }}>
                <strong>Tracking Number:</strong> {order.trackingNumber}
              </div>
            )}

            {order.orderStatus === 'cancelled' && (
              <div style={{ marginTop: 16, padding: 12, border: '1px solid var(--border)', borderRadius: 'var(--radius)', background: '#fff5f5' }}>
                <div style={{ fontWeight: 600, marginBottom: 6 }}>Cancellation Reason</div>
                <div style={{ color: 'var(--text-light)', fontSize: 14 }}>{order.cancellationReason || 'No reason provided'}</div>
              </div>
            )}
          </div>

          {/* Items */}
          <div className="card" style={{ padding: 24 }}>
            <h3 style={{ marginBottom: 16 }}>Items Ordered</h3>
            {order.orderItems?.map((item, i) => {
              const p = item.product;
              return (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 0', borderBottom: i < order.orderItems.length - 1 ? '1px solid var(--border)' : 'none' }}>
                  <img src={p?.images?.[0] || item.image || 'https://images.unsplash.com/photo-1548094990-c16ca90f1f0d?w=60'} alt={p?.name || item.name} style={{ width: 56, height: 56, objectFit: 'cover', borderRadius: 'var(--radius)' }} onError={e => { e.target.src = 'https://images.unsplash.com/photo-1548094990-c16ca90f1f0d?w=60'; }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 15 }}>{p?.name || item.name}</div>
                    <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>₹{item.price} × {item.quantity}</div>
                  </div>
                  <strong style={{ color: 'var(--primary-dark)' }}>₹{item.price * item.quantity}</strong>
                </div>
              );
            })}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            {/* Shipping */}
            <div className="card" style={{ padding: 20 }}>
              <h4 style={{ marginBottom: 12, fontSize: 15 }}>Shipping Address</h4>
              <p style={{ fontSize: 14, color: 'var(--text-light)', lineHeight: 1.7 }}>
                {order.shippingAddress?.street}<br />
                {order.shippingAddress?.city}, {order.shippingAddress?.state} {order.shippingAddress?.zipCode}<br />
                {order.shippingAddress?.country}
              </p>
            </div>

            {/* Summary */}
            <div className="card" style={{ padding: 20 }}>
              <h4 style={{ marginBottom: 12, fontSize: 15 }}>Payment Summary</h4>
              <div style={{ fontSize: 14, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-light)' }}><span>Items</span><span>₹{order.itemsPrice}</span></div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-light)' }}><span>Shipping</span><span>₹{order.shippingPrice}</span></div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-light)' }}><span>Tax</span><span>₹{order.taxPrice}</span></div>
                {order.discountAmount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--success)' }}>
                    <span>Coupon {order.couponCode ? `(${order.couponCode})` : ''}</span>
                    <span>-₹{order.discountAmount}</span>
                  </div>
                )}
                <div style={{ height: 1, background: 'var(--border)', margin: '4px 0' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 16 }}><span>Total</span><span style={{ color: 'var(--primary-dark)' }}>₹{order.totalPrice}</span></div>
                <div style={{ marginTop: 4, color: 'var(--text-muted)' }}>via {order.paymentMethod}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
