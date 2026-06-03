import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import './css/AdminTable.css';

const STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
const STATUS_BADGE = { pending: 'badge-warning', confirmed: 'badge-info', processing: 'badge-info', shipped: 'badge-info', delivered: 'badge-success', cancelled: 'badge-error' };

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [filterStatus, setFilterStatus] = useState('');
  const [total, setTotal] = useState(0);
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [trackingByOrder, setTrackingByOrder] = useState({});

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (filterStatus) params.status = filterStatus;
      const { data } = await api.get('/admin/orders', { params });
      setOrders(data.orders);
      setPages(data.pages);
      setTotal(data.total);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, [page, filterStatus]);

  const updateStatus = async (orderId, orderStatus, trackingNumber) => {
    try {
      const { data } = await api.put(`/admin/orders/${orderId}/status`, { orderStatus, trackingNumber });
      setOrders(prev => prev.map(o => o._id === orderId ? data.order : o));
      toast.success('Status updated!');
    } catch {
      toast.error('Failed to update status');
    }
  };

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Orders</h1>
          <p>{total} total orders</p>
        </div>
      </div>

      <div className="table-card">
        <div className="table-toolbar">
          <select className="form-input" value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1); }}>
            <option value="">All Statuses</option>
            {STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
          </select>
        </div>

        {loading ? <div className="spinner" /> : (
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(order => (
                  <React.Fragment key={order._id}>
                    <tr>
                      <td><strong>#{order._id?.slice(-8).toUpperCase()}</strong></td>
                      <td>
                        <div>
                          <div style={{ fontWeight: 600 }}>{order.user?.name}</div>
                          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{order.user?.email}</div>
                        </div>
                      </td>
                      <td>{order.orderItems?.length} items</td>
                      <td><strong style={{ color: 'var(--primary-dark)' }}>₹{order.totalPrice}</strong></td>
                      <td>{order.paymentMethod}</td>
                      <td><span className={`badge ${STATUS_BADGE[order.orderStatus]}`}>{order.orderStatus}</span></td>
                      <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{new Date(order.createdAt).toLocaleDateString()}</td>
                      <td>
                        <div className="action-btns">
                          <button className="btn btn-outline btn-sm" onClick={() => setExpandedOrder(expandedOrder === order._id ? null : order._id)}>
                            {expandedOrder === order._id ? 'Close' : 'Manage'}
                          </button>
                        </div>
                      </td>
                    </tr>
                    {expandedOrder === order._id && (
                      <tr>
                        <td colSpan={8} style={{ background: 'var(--surface-2)', padding: 0 }}>
                          <div style={{ padding: 20 }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 16 }}>
                              <div>
                                <h4 style={{ marginBottom: 8, fontSize: 14 }}>Order Items</h4>
                                {order.orderItems?.map((item, i) => (
                                  <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
                                    <span style={{ flex: 1, fontSize: 13 }}>
                                      {item.product?._id ? (
                                        <Link to={`/product/${item.product.slug || item.product._id}`} target="_blank" rel="noreferrer">
                                          {item.name || item.product?.name}
                                        </Link>
                                      ) : (
                                        item.name || item.product?.name
                                      )}
                                    </span>
                                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>× {item.quantity}</span>
                                    <span style={{ fontWeight: 600 }}>₹{item.price * item.quantity}</span>
                                  </div>
                                ))}
                              </div>
                              <div>
                                <h4 style={{ marginBottom: 8, fontSize: 14 }}>Shipping Address</h4>
                                <p style={{ fontSize: 13, color: 'var(--text-light)', lineHeight: 1.7 }}>
                                  {order.shippingAddress?.street}<br />
                                  {order.shippingAddress?.city}, {order.shippingAddress?.state} {order.shippingAddress?.zipCode}
                                </p>
                                <div style={{ marginTop: 10 }}>
                                  <label style={{ fontSize: 12, color: 'var(--text-muted)' }}>Tracking Number</label>
                                  <input
                                    className="form-input"
                                    placeholder="Enter tracking number"
                                    value={trackingByOrder[order._id] ?? order.trackingNumber ?? ''}
                                    onChange={(e) => setTrackingByOrder((prev) => ({ ...prev, [order._id]: e.target.value }))}
                                  />
                                </div>
                              </div>
                            </div>
                            <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                              <span style={{ fontSize: 14, fontWeight: 600 }}>Update Status:</span>
                              {STATUSES.map(s => (
                                <button
                                  key={s}
                                  className={`btn btn-sm ${order.orderStatus === s ? 'btn-primary' : 'btn-outline'}`}
                                  onClick={() => updateStatus(order._id, s, trackingByOrder[order._id] ?? order.trackingNumber ?? '')}
                                >
                                  {s}
                                </button>
                              ))}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pages > 1 && (
          <div className="pagination" style={{ padding: '16px 0' }}>
            {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
              <button key={p} className={`page-btn ${page === p ? 'active' : ''}`} onClick={() => setPage(p)}>{p}</button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
