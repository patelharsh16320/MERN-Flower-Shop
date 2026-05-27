import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import './css/Dashboard.css';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/dashboard').then(({ data }) => setData(data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="spinner" />;

  const { stats, recentOrders, topProducts } = data || {};

  const STATUS_BADGE = { pending: 'badge-warning', confirmed: 'badge-info', processing: 'badge-info', shipped: 'badge-info', delivered: 'badge-success', cancelled: 'badge-error' };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <p>Welcome back! Here's what's happening in your store.</p>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        {[
          { label: 'Total Revenue', value: `₹${stats?.totalRevenue?.toLocaleString() || 0}`, icon: '💰', color: '#e8f5e9', iconColor: '#4caf50' },
          { label: 'Total Orders', value: stats?.totalOrders || 0, icon: '📦', color: '#fff3e0', iconColor: '#ff9800' },
          { label: 'Total Users', value: stats?.totalUsers || 0, icon: '👥', color: '#e3f2fd', iconColor: '#2196f3' },
          { label: 'Total Products', value: stats?.totalProducts || 0, icon: '🌸', color: '#fce4ec', iconColor: '#e91e63' },
        ].map(s => (
          <div key={s.label} className="stat-card" style={{ background: s.color }}>
            <div className="stat-icon" style={{ color: s.iconColor }}>{s.icon}</div>
            <div>
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Order Status */}
      <div className="status-row">
        {[
          { label: 'Pending', value: stats?.pendingOrders, color: 'var(--warning)' },
          { label: 'Delivered', value: stats?.deliveredOrders, color: 'var(--success)' },
          { label: 'Cancelled', value: stats?.cancelledOrders, color: 'var(--error)' },
        ].map(s => (
          <div key={s.label} className="mini-stat">
            <span style={{ color: s.color, fontSize: 24, fontWeight: 700 }}>{s.value}</span>
            <span>{s.label} Orders</span>
          </div>
        ))}
      </div>

      <div className="dashboard-grid">
        {/* Recent Orders */}
        <div className="dashboard-card">
          <div className="card-header">
            <h3>Recent Orders</h3>
            <Link to="/admin/orders" className="btn btn-ghost btn-sm">View All →</Link>
          </div>
          <div className="recent-orders">
            {recentOrders?.length === 0 && <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 24 }}>No orders yet</p>}
            {recentOrders?.map(order => (
              <div key={order._id} className="recent-order-row">
                <div className="order-row-info">
                  <strong>#{order._id?.slice(-6).toUpperCase()}</strong>
                  <span>{order.user?.name}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span className={`badge ${STATUS_BADGE[order.orderStatus]}`}>{order.orderStatus}</span>
                  <strong style={{ color: 'var(--primary-dark)' }}>₹{order.totalPrice}</strong>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Products */}
        <div className="dashboard-card">
          <div className="card-header">
            <h3>Top Products</h3>
            <Link to="/admin/products" className="btn btn-ghost btn-sm">View All →</Link>
          </div>
          <div className="top-products">
            {topProducts?.map((product, i) => (
              <div key={product._id} className="top-product-row">
                <span className="rank">#{i + 1}</span>
                <img src={product.images?.[0] || 'https://images.unsplash.com/photo-1548094990-c16ca90f1f0d?w=40'} alt={product.name} onError={e => { e.target.src = 'https://images.unsplash.com/photo-1548094990-c16ca90f1f0d?w=40'; }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{product.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{product.numReviews} reviews · ⭐ {product.rating}</div>
                </div>
                <span style={{ fontWeight: 700, color: 'var(--primary-dark)' }}>₹{product.discountPrice || product.price}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="dashboard-card" style={{ marginTop: 20 }}>
        <h3 style={{ marginBottom: 16 }}>Quick Actions</h3>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Link to="/admin/products/add" className="btn btn-primary">+ Add Product</Link>
          <Link to="/admin/orders" className="btn btn-outline">Manage Orders</Link>
          <Link to="/admin/users" className="btn btn-outline">Manage Users</Link>
        </div>
      </div>
    </div>
  );
}
