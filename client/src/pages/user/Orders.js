import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import './css/Orders.css';

const STATUS_BADGE = {
  pending: 'badge-warning',
  confirmed: 'badge-info',
  processing: 'badge-info',
  shipped: 'badge-info',
  delivered: 'badge-success',
  cancelled: 'badge-error'
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/orders/my-orders')
      .then(({ data }) => setOrders(data.orders))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="spinner" style={{ marginTop: 80 }} />;

  return (
    <div className="page">
      <div className="container">
        <h1 className="section-title" style={{ marginBottom: 28 }}>📦 My Orders</h1>

        {orders.length === 0 ? (
          <div className="empty-state">
            <div className="icon">📦</div>
            <h3>No orders yet</h3>
            <p>Start shopping to see your orders here!</p>
            <Link to="/shop" className="btn btn-primary" style={{ marginTop: 16 }}>Shop Now 🌸</Link>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map(order => (
              <div key={order._id} className="order-card">
                <div className="order-card-header">
                  <div>
                    <span className="order-id">Order #{order._id?.slice(-8).toUpperCase()}</span>
                    <span className="order-date">{new Date(order.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span className={`badge ${STATUS_BADGE[order.orderStatus]}`}>{order.orderStatus.charAt(0).toUpperCase() + order.orderStatus.slice(1)}</span>
                    <strong className="order-total">₹{order.totalPrice}</strong>
                  </div>
                </div>

                <div className="order-items-preview">
                  {order.orderItems?.slice(0, 3).map((item, i) => (
                    <div key={i} className="order-item-preview">
                      <img src={item.product?.images?.[0] || item.image || 'https://images.unsplash.com/photo-1548094990-c16ca90f1f0d?w=60'} alt={item.name || item.product?.name} onError={e => { e.target.src = 'https://images.unsplash.com/photo-1548094990-c16ca90f1f0d?w=60'; }} />
                      <span>{item.name || item.product?.name}</span>
                      <span className="order-item-qty">× {item.quantity}</span>
                    </div>
                  ))}
                  {order.orderItems?.length > 3 && (
                    <span className="more-items">+{order.orderItems.length - 3} more items</span>
                  )}
                </div>

                <div className="order-card-footer">
                  <span className="order-payment">{order.paymentMethod}</span>
                  <Link to={`/orders/${order._id}`} className="btn btn-outline btn-sm">View Details →</Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
