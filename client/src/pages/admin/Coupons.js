import React, { useEffect, useState } from "react";
import api from "../../utils/api";
import toast from "react-hot-toast";
import "./css/AdminTable.css";

const initialForm = {
  code: "",
  discountPercentage: 10,
  minOrderAmount: 0,
  maxDiscountAmount: 0,
  usageLimit: 0,
  expiresAt: "",
  isActive: true,
};

export default function Coupons() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState("");
  const [form, setForm] = useState(initialForm);

  const fetchCoupons = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/admin/coupons");
      setCoupons(data.coupons || []);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to fetch coupons");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const resetForm = () => {
    setForm(initialForm);
    setEditingId("");
  };

  const submitForm = async (e) => {
    e.preventDefault();
    if (!form.code.trim()) {
      toast.error("Coupon code is required");
      return;
    }
    if (!form.expiresAt) {
      toast.error("Expiry date is required");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        code: form.code.trim().toUpperCase(),
        discountPercentage: Number(form.discountPercentage),
        minOrderAmount: Number(form.minOrderAmount),
        maxDiscountAmount: Number(form.maxDiscountAmount),
        usageLimit: Number(form.usageLimit),
      };

      if (editingId) {
        await api.put(`/admin/coupons/${editingId}`, payload);
        toast.success("Coupon updated");
      } else {
        await api.post("/admin/coupons", payload);
        toast.success("Coupon created");
      }

      resetForm();
      fetchCoupons();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save coupon");
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (coupon) => {
    setEditingId(coupon._id);
    setForm({
      code: coupon.code || "",
      discountPercentage: coupon.discountPercentage || 10,
      minOrderAmount: coupon.minOrderAmount || 0,
      maxDiscountAmount: coupon.maxDiscountAmount || 0,
      usageLimit: coupon.usageLimit || 0,
      expiresAt: coupon.expiresAt
        ? new Date(coupon.expiresAt).toISOString().slice(0, 10)
        : "",
      isActive: !!coupon.isActive,
    });
  };

  const deleteCoupon = async (id) => {
    if (!window.confirm("Delete this coupon?")) return;
    try {
      await api.delete(`/admin/coupons/${id}`);
      toast.success("Coupon deleted");
      fetchCoupons();
      if (editingId === id) resetForm();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete coupon");
    }
  };

  const isExpired = (date) => new Date(date) < new Date();

  return (
    <div>
      {/* ── Page header ── */}
      <div className="admin-page-header">
        <div>
          <h1>🏷️ Coupons</h1>
          <p>Create and manage discount codes for your customers</p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            {coupons.filter(c => c.isActive).length} active &nbsp;·&nbsp; {coupons.length} total
          </span>
        </div>
      </div>

      {/* ── Two-column layout ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '360px 1fr', gap: 20, alignItems: 'start' }}>

        {/* ── Form panel ── */}
        <div className="table-card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h3 style={{ margin: 0, fontSize: 16 }}>
              {editingId ? '✏️ Edit Coupon' : '➕ New Coupon'}
            </h3>
            {editingId && (
              <button className="btn btn-ghost btn-sm" type="button" onClick={resetForm}>✕ Cancel</button>
            )}
          </div>

          <form onSubmit={submitForm} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Code */}
            <div className="form-group">
              <label className="form-label">Coupon Code *</label>
              <input
                className="form-input"
                placeholder="e.g. SUMMER20"
                value={form.code}
                style={{ textTransform: 'uppercase', letterSpacing: 1, fontWeight: 700 }}
                onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))}
              />
            </div>

            {/* Discount % + Expiry */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Discount %  *</label>
                <input
                  className="form-input"
                  type="number"
                  min="1"
                  max="90"
                  placeholder="10"
                  value={form.discountPercentage}
                  onChange={(e) => setForm((f) => ({ ...f, discountPercentage: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Expiry Date *</label>
                <input
                  className="form-input"
                  type="date"
                  value={form.expiresAt}
                  onChange={(e) => setForm((f) => ({ ...f, expiresAt: e.target.value }))}
                />
              </div>
            </div>

            {/* Min order + Max discount */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Min Order (₹)</label>
                <input
                  className="form-input"
                  type="number"
                  min="0"
                  placeholder="0"
                  value={form.minOrderAmount}
                  onChange={(e) => setForm((f) => ({ ...f, minOrderAmount: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Max Discount (₹)</label>
                <input
                  className="form-input"
                  type="number"
                  min="0"
                  placeholder="0 = no cap"
                  value={form.maxDiscountAmount}
                  onChange={(e) => setForm((f) => ({ ...f, maxDiscountAmount: e.target.value }))}
                />
              </div>
            </div>

            {/* Usage limit */}
            <div className="form-group">
              <label className="form-label">Usage Limit</label>
              <input
                className="form-input"
                type="number"
                min="0"
                placeholder="0 = unlimited"
                value={form.usageLimit}
                onChange={(e) => setForm((f) => ({ ...f, usageLimit: e.target.value }))}
              />
            </div>

            {/* Active toggle */}
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, cursor: 'pointer', padding: '10px 14px', border: '1px solid var(--border)', borderRadius: 'var(--radius)', background: form.isActive ? '#f0fdf4' : 'var(--surface-2)' }}>
              <input
                type="checkbox"
                checked={form.isActive}
                style={{ width: 16, height: 16, cursor: 'pointer' }}
                onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
              />
              <span style={{ fontWeight: 600 }}>Active</span>
              <span style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--text-muted)' }}>
                {form.isActive ? 'Visible to customers' : 'Hidden from customers'}
              </span>
            </label>

            {/* Submit */}
            <button className="btn btn-primary btn-full" type="submit" disabled={saving} style={{ marginTop: 4 }}>
              {saving ? 'Saving...' : editingId ? '✓ Update Coupon' : '+ Create Coupon'}
            </button>
          </form>
        </div>

        {/* ── Table panel ── */}
        <div className="table-card">
          <div className="table-toolbar" style={{ justifyContent: 'space-between' }}>
            <span style={{ fontSize: 15, fontWeight: 700 }}>All Coupons</span>
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{coupons.length} codes</span>
          </div>

          {loading ? (
            <div className="spinner" style={{ margin: '40px auto' }} />
          ) : coupons.length === 0 ? (
            <div style={{ padding: '48px 24px', textAlign: 'center', color: 'var(--text-muted)' }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>🏷️</div>
              <p style={{ fontWeight: 600, fontSize: 15 }}>No coupons yet</p>
              <p style={{ fontSize: 13 }}>Use the form to create your first coupon</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Discount</th>
                    <th>Min Order</th>
                    <th>Usage</th>
                    <th>Expiry</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {coupons.map((coupon) => {
                    const expired = isExpired(coupon.expiresAt);
                    const usagePct = coupon.usageLimit > 0
                      ? Math.min(100, Math.round((coupon.usedCount / coupon.usageLimit) * 100))
                      : null;
                    return (
                      <tr key={coupon._id} style={{ opacity: !coupon.isActive || expired ? 0.6 : 1 }}>
                        {/* Code */}
                        <td>
                          <span style={{
                            display: 'inline-block',
                            padding: '4px 10px',
                            borderRadius: 6,
                            background: 'var(--surface-2)',
                            border: '1px dashed var(--border)',
                            fontFamily: 'monospace',
                            fontWeight: 700,
                            fontSize: 13,
                            letterSpacing: 1,
                          }}>
                            {coupon.code}
                          </span>
                        </td>

                        {/* Discount */}
                        <td>
                          <span style={{ fontWeight: 700, color: 'var(--primary-dark)', fontSize: 15 }}>
                            {coupon.discountPercentage}%
                          </span>
                          {coupon.maxDiscountAmount > 0 && (
                            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                              max ₹{coupon.maxDiscountAmount}
                            </div>
                          )}
                        </td>

                        {/* Min order */}
                        <td>
                          {coupon.minOrderAmount > 0
                            ? <span>₹{coupon.minOrderAmount}</span>
                            : <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>No min</span>}
                        </td>

                        {/* Usage */}
                        <td>
                          <div style={{ fontSize: 13, fontWeight: 600 }}>
                            {coupon.usedCount} / {coupon.usageLimit || '∞'}
                          </div>
                          {usagePct !== null && (
                            <div style={{ width: 80, height: 4, background: 'var(--border)', borderRadius: 4, marginTop: 4 }}>
                              <div style={{ width: `${usagePct}%`, height: '100%', borderRadius: 4, background: usagePct >= 90 ? 'var(--error)' : 'var(--primary)' }} />
                            </div>
                          )}
                        </td>

                        {/* Expiry */}
                        <td>
                          <span style={{ fontSize: 13, color: expired ? 'var(--error)' : 'var(--text)' }}>
                            {new Date(coupon.expiresAt).toLocaleDateString()}
                          </span>
                          {expired && <div style={{ fontSize: 11, color: 'var(--error)' }}>Expired</div>}
                        </td>

                        {/* Status */}
                        <td>
                          <span className={`badge ${coupon.isActive && !expired ? 'badge-success' : 'badge-error'}`}>
                            {!coupon.isActive ? 'Inactive' : expired ? 'Expired' : 'Active'}
                          </span>
                        </td>

                        {/* Actions */}
                        <td>
                          <div className="action-btns">
                            <button
                              className={`btn btn-sm ${editingId === coupon._id ? 'btn-primary' : 'btn-outline'}`}
                              onClick={() => editingId === coupon._id ? resetForm() : startEdit(coupon)}
                            >
                              {editingId === coupon._id ? 'Editing' : 'Edit'}
                            </button>
                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() => deleteCoupon(coupon._id)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
