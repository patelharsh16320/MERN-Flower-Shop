import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import './css/Profile.css';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [tab, setTab] = useState('profile');
  const [profileForm, setProfileForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [addrForm, setAddrForm] = useState({ street: '', city: '', state: '', zipCode: '', country: 'India', isDefault: false });
  const [saving, setSaving] = useState(false);

  const updateProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/users/profile', profileForm);
      updateUser(data.user);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update');
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) { toast.error('Passwords do not match'); return; }
    if (pwForm.newPassword.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setSaving(true);
    try {
      await api.put('/users/change-password', { currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      toast.success('Password changed!');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setSaving(false);
    }
  };

  const addAddress = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.post('/users/addresses', addrForm);
      updateUser({ ...user, addresses: data.addresses });
      toast.success('Address added!');
      setAddrForm({ street: '', city: '', state: '', zipCode: '', country: 'India', isDefault: false });
    } catch (err) {
      toast.error('Failed to add address');
    } finally {
      setSaving(false);
    }
  };

  const deleteAddress = async (id) => {
    try {
      const { data } = await api.delete(`/users/addresses/${id}`);
      updateUser({ ...user, addresses: data.addresses });
      toast.success('Address deleted');
    } catch (err) {
      toast.error('Failed to delete address');
    }
  };

  const makeDefaultAddress = async (id) => {
    try {
      const { data } = await api.patch(`/users/addresses/${id}/default`);
      updateUser({ ...user, addresses: data.addresses });
      toast.success('Default address updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update default address');
    }
  };

  const TABS = [
    { id: 'profile', label: '👤 Profile', },
    { id: 'password', label: '🔒 Password', },
    { id: 'addresses', label: '📍 Addresses', },
  ];

  return (
    <div className="page">
      <div className="container">
        <div className="profile-layout">
          <aside className="profile-sidebar">
            <div className="profile-avatar-big">{user?.name?.charAt(0)?.toUpperCase()}</div>
            <h3>{user?.name}</h3>
            <p>{user?.email}</p>
            {user?.role === 'admin' && <span className="badge badge-error" style={{ marginTop: 8 }}>Admin</span>}
            <nav className="profile-nav">
              {TABS.map(t => (
                <button key={t.id} className={`profile-nav-item ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
                  {t.label}
                </button>
              ))}
            </nav>
          </aside>

          <div className="profile-content">
            {tab === 'profile' && (
              <div className="profile-card">
                <h2>Personal Information</h2>
                <form onSubmit={updateProfile}>
                  <div className="form-group">
                    <label className="form-label">Full Name</label>
                    <input className="form-input" value={profileForm.name} onChange={e => setProfileForm(f => ({ ...f, name: e.target.value }))} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email (cannot change)</label>
                    <input className="form-input" value={user?.email} disabled style={{ opacity: 0.6 }} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Phone Number</label>
                    <input className="form-input" value={profileForm.phone} onChange={e => setProfileForm(f => ({ ...f, phone: e.target.value }))} placeholder="+91 98765 43210" />
                  </div>
                  <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
                </form>
              </div>
            )}

            {tab === 'password' && (
              <div className="profile-card">
                <h2>Change Password</h2>
                <form onSubmit={changePassword}>
                  <div className="form-group">
                    <label className="form-label">Current Password</label>
                    <input className="form-input" type="password" value={pwForm.currentPassword} onChange={e => setPwForm(f => ({ ...f, currentPassword: e.target.value }))} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">New Password</label>
                    <input className="form-input" type="password" value={pwForm.newPassword} onChange={e => setPwForm(f => ({ ...f, newPassword: e.target.value }))} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Confirm New Password</label>
                    <input className="form-input" type="password" value={pwForm.confirmPassword} onChange={e => setPwForm(f => ({ ...f, confirmPassword: e.target.value }))} required />
                  </div>
                  <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? 'Updating...' : 'Update Password'}</button>
                </form>
              </div>
            )}

            {tab === 'addresses' && (
              <div className="profile-card">
                <h2>Saved Addresses</h2>
                {user?.addresses?.length === 0 && (
                  <div className="empty-state" style={{ padding: '24px 0' }}>
                    <div className="icon">📍</div>
                    <h3>No addresses saved</h3>
                  </div>
                )}
                <div className="addresses-list">
                  {user?.addresses?.map(addr => (
                    <div key={addr._id} className="address-item">
                      <div className="addr-info">
                        <p>{addr.street}</p>
                        <p>{addr.city}, {addr.state} {addr.zipCode}</p>
                        <p>{addr.country}</p>
                        {addr.isDefault && <span className="badge badge-primary">Default</span>}
                      </div>
                      <div style={{ display: 'flex', gap: 8 }}>
                        {!addr.isDefault && (
                          <button className="btn btn-outline btn-sm" onClick={() => makeDefaultAddress(addr._id)}>
                            Make Default
                          </button>
                        )}
                        <button className="btn btn-danger btn-sm" onClick={() => deleteAddress(addr._id)}>Delete</button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="divider" />
                <h3 style={{ marginBottom: 16 }}>Add New Address</h3>
                <form onSubmit={addAddress}>
                  <div className="form-group">
                    <label className="form-label">Street Address</label>
                    <input className="form-input" value={addrForm.street} onChange={e => setAddrForm(f => ({ ...f, street: e.target.value }))} required />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    <div className="form-group">
                      <label className="form-label">City</label>
                      <input className="form-input" value={addrForm.city} onChange={e => setAddrForm(f => ({ ...f, city: e.target.value }))} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">State</label>
                      <input className="form-input" value={addrForm.state} onChange={e => setAddrForm(f => ({ ...f, state: e.target.value }))} required />
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    <div className="form-group">
                      <label className="form-label">ZIP Code</label>
                      <input className="form-input" value={addrForm.zipCode} onChange={e => setAddrForm(f => ({ ...f, zipCode: e.target.value }))} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Country</label>
                      <input className="form-input" value={addrForm.country} onChange={e => setAddrForm(f => ({ ...f, country: e.target.value }))} />
                    </div>
                  </div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, fontSize: 14 }}>
                    <input type="checkbox" checked={addrForm.isDefault} onChange={e => setAddrForm(f => ({ ...f, isDefault: e.target.checked }))} />
                    Set as default address
                  </label>
                  <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? 'Adding...' : 'Add Address'}</button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
