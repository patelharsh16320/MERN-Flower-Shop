import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import './css/AddEditProduct.css';

const CATEGORIES = ['Rose', 'Tulip', 'Lily', 'Sunflower', 'Orchid', 'Daisy', 'Carnation', 'Marigold', 'Lavender', 'Bouquet', 'Exotic', 'Seasonal'];
const OCCASIONS = ['Birthday', 'Wedding', 'Anniversary', 'Valentine', 'Funeral', 'Graduation', 'General'];

const INITIAL = {
  name: '', description: '', price: '', discountPrice: '', category: 'Rose', occasion: 'General',
  stock: '', color: '', isFeatured: false, images: [''], tags: ''
};

export default function AddEditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;
  const [form, setForm] = useState(INITIAL);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEdit);

  useEffect(() => {
    if (isEdit) {
      api.get(`/products/${id}`)
        .then(({ data }) => {
          const p = data.product;
          setForm({
            name: p.name, description: p.description, price: p.price, discountPrice: p.discountPrice || '',
            category: p.category, occasion: p.occasion, stock: p.stock, color: p.color || '',
            isFeatured: p.isFeatured, images: p.images?.length ? p.images : [''], tags: p.tags?.join(', ') || ''
          });
        })
        .catch(() => toast.error('Product not found'))
        .finally(() => setFetching(false));
    }
  }, [id, isEdit]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        discountPrice: form.discountPrice ? Number(form.discountPrice) : 0,
        stock: Number(form.stock),
        images: form.images.filter(i => i.trim()),
        tags: form.tags ? form.tags.split(',').map(t => t.trim()) : [],
      };
      if (isEdit) {
        await api.put(`/products/${id}`, payload);
        toast.success('Product updated!');
      } else {
        await api.post('/products', payload);
        toast.success('Product created!');
      }
      navigate('/admin/products');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save product');
    } finally {
      setLoading(false);
    }
  };

  const addImageField = () => setForm(f => ({ ...f, images: [...f.images, ''] }));
  const updateImage = (idx, val) => setForm(f => ({ ...f, images: f.images.map((img, i) => i === idx ? val : img) }));
  const removeImage = (idx) => setForm(f => ({ ...f, images: f.images.filter((_, i) => i !== idx) }));

  if (fetching) return <div className="spinner" />;

  return (
    <div className="add-product">
      <div className="admin-page-header">
        <div>
          <h1>{isEdit ? 'Edit Product' : 'Add New Product'}</h1>
          <p>{isEdit ? 'Update product details' : 'Create a new flower product'}</p>
        </div>
        <button className="btn btn-ghost" onClick={() => navigate('/admin/products')}>← Back</button>
      </div>

      <form onSubmit={handleSubmit} className="product-form">
        <div className="form-grid">
          <div className="form-section">
            <h3>Basic Information</h3>

            <div className="form-group">
              <label className="form-label">Product Name *</label>
              <input className="form-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Red Rose Bouquet" required />
            </div>

            <div className="form-group">
              <label className="form-label">Description *</label>
              <textarea className="form-input" rows={4} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Describe the product..." required />
            </div>

            <div className="form-row-3">
              <div className="form-group">
                <label className="form-label">Price (₹) *</label>
                <input className="form-input" type="number" min="0" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} required />
              </div>
              <div className="form-group">
                <label className="form-label">Discount Price (₹)</label>
                <input className="form-input" type="number" min="0" value={form.discountPrice} onChange={e => setForm(f => ({ ...f, discountPrice: e.target.value }))} placeholder="0 = no discount" />
              </div>
              <div className="form-group">
                <label className="form-label">Stock *</label>
                <input className="form-input" type="number" min="0" value={form.stock} onChange={e => setForm(f => ({ ...f, stock: e.target.value }))} required />
              </div>
            </div>

            <div className="form-row-2">
              <div className="form-group">
                <label className="form-label">Category *</label>
                <select className="form-input" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Occasion</label>
                <select className="form-input" value={form.occasion} onChange={e => setForm(f => ({ ...f, occasion: e.target.value }))}>
                  {OCCASIONS.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
            </div>

            <div className="form-row-2">
              <div className="form-group">
                <label className="form-label">Color</label>
                <input className="form-input" value={form.color} onChange={e => setForm(f => ({ ...f, color: e.target.value }))} placeholder="e.g. Red, Pink, Mixed" />
              </div>
              <div className="form-group">
                <label className="form-label">Tags (comma separated)</label>
                <input className="form-input" value={form.tags} onChange={e => setForm(f => ({ ...f, tags: e.target.value }))} placeholder="rose, love, valentine" />
              </div>
            </div>

            <label className="featured-toggle">
              <input type="checkbox" checked={form.isFeatured} onChange={e => setForm(f => ({ ...f, isFeatured: e.target.checked }))} />
              <span>Mark as Featured Product</span>
            </label>
          </div>

          <div className="form-section">
            <h3>Product Images</h3>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16 }}>Add image URLs for the product. First image will be the main display image.</p>

            {form.images.map((img, idx) => (
              <div key={idx} className="image-input-row">
                <input
                  className="form-input"
                  value={img}
                  onChange={e => updateImage(idx, e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                />
                {img && (
                  <div className="img-preview">
                    <img src={img} alt="" onError={e => { e.target.style.display = 'none'; }} />
                  </div>
                )}
                {form.images.length > 1 && (
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => removeImage(idx)}>✕</button>
                )}
              </div>
            ))}

            <button type="button" className="btn btn-outline btn-sm" onClick={addImageField}>+ Add Image URL</button>
          </div>
        </div>

        <div className="form-actions">
          <button type="button" className="btn btn-ghost" onClick={() => navigate('/admin/products')}>Cancel</button>
          <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
            {loading ? 'Saving...' : isEdit ? 'Update Product' : 'Create Product'}
          </button>
        </div>
      </form>
    </div>
  );
}
