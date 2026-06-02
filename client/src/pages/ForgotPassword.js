import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import toast from 'react-hot-toast';
import './css/Auth.css';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetUrl, setResetUrl] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResetUrl('');

    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      toast.success(data.message || 'Reset link generated');
      if (data.resetUrl) {
        setResetUrl(data.resetUrl);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate reset link');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">🔐</div>
          <h1>Forgot Password</h1>
          <p>Enter your account email to get a reset link</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              className="form-input"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <button className="btn btn-primary btn-full btn-lg" type="submit" disabled={loading}>
            {loading ? 'Generating...' : 'Generate Reset Link'}
          </button>
        </form>

        {resetUrl && (
          <div className="demo-credentials" style={{ marginTop: 18, textAlign: 'left' }}>
            <strong>Reset Link:</strong>
            <div style={{ marginTop: 6, wordBreak: 'break-all' }}>
              <a href={resetUrl}>{resetUrl}</a>
            </div>
          </div>
        )}

        <div className="auth-footer">
          <p>Remember your password? <Link to="/login">Sign in →</Link></p>
        </div>
      </div>
    </div>
  );
}
