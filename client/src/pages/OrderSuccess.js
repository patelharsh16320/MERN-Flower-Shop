import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../utils/api';
import './css/OrderSuccess.css';

export default function OrderSuccess() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    api.get(`/orders/${id}`).then(({ data }) => setOrder(data.order)).catch(console.error);
  }, [id]);

  return (
    <div className="page">
      <div className="container">
        <div className="success-box">
          <div className="success-icon">🌸</div>
          <h1>Order Placed Successfully!</h1>
          <p>Thank you for your order. We'll deliver your fresh flowers soon!</p>

          {order && (
            <div className="order-info-box">
              <div className="order-info-row">
                <span>Order ID</span>
                <strong>#{order._id?.slice(-8).toUpperCase()}</strong>
              </div>
              <div className="order-info-row">
                <span>Total Amount</span>
                <strong>₹{order.totalPrice}</strong>
              </div>
              <div className="order-info-row">
                <span>Payment Method</span>
                <strong>{order.paymentMethod}</strong>
              </div>
              <div className="order-info-row">
                <span>Status</span>
                <span className="badge badge-warning">Pending</span>
              </div>
            </div>
          )}

          <div className="success-actions">
            <Link to={`/orders/${id}`} className="btn btn-primary btn-lg">View Order Details</Link>
            <Link to="/shop" className="btn btn-outline btn-lg">Continue Shopping 🌸</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
