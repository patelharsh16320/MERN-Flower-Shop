import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import './css/AdminTable.css';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState('');
  const [total, setTotal] = useState(0);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (search) params.search = search;
      const { data } = await api.get('/products', { params });
      setProducts(data.products);
      setPages(data.pages);
      setTotal(data.total);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProducts(); }, [page, search]);

  const deleteProduct = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await api.delete(`/products/${id}`);
      toast.success('Product deleted');
      fetchProducts();
    } catch {
      toast.error('Failed to delete');
    }
  };

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Products</h1>
          <p>{total} total products</p>
        </div>
        <Link to="/admin/products/add" className="btn btn-primary">+ Add Product</Link>
      </div>

      <div className="table-card">
        <div className="table-toolbar">
          <input className="form-input search-input" placeholder="Search products..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
        </div>

        {loading ? <div className="spinner" /> : (
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Rating</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map(p => (
                  <tr key={p._id}>
                    <td>
                      <div className="product-cell">
                        <img src={p.images?.[0] || 'https://images.unsplash.com/photo-1548094990-c16ca90f1f0d?w=50'} alt={p.name} onError={e => { e.target.src = 'https://images.unsplash.com/photo-1548094990-c16ca90f1f0d?w=50'; }} />
                        <Link to={`/product/${p.slug || p._id}`} target="_blank" rel="noreferrer">{p.name}</Link>
                      </div>
                    </td>
                    <td><span className="badge badge-primary">{p.category}</span></td>
                    <td>
                      <div>
                        <span style={{ fontWeight: 700 }}>₹{p.discountPrice || p.price}</span>
                        {p.discountPrice > 0 && <span style={{ fontSize: 12, color: 'var(--text-muted)', textDecoration: 'line-through', marginLeft: 4 }}>₹{p.price}</span>}
                      </div>
                    </td>
                    <td>
                      <span style={{ color: p.stock === 0 ? 'var(--error)' : p.stock < 10 ? 'var(--warning)' : 'var(--success)', fontWeight: 600 }}>
                        {p.stock}
                      </span>
                    </td>
                    <td>⭐ {p.rating} ({p.numReviews})</td>
                    <td>
                      {p.isFeatured && <span className="badge badge-success">Featured</span>}
                      {!p.isFeatured && <span className="badge" style={{ background: '#f5f5f5', color: '#999' }}>Regular</span>}
                    </td>
                    <td>
                      <div className="action-btns">
                        <Link to={`/admin/products/edit/${p._id}`} className="btn btn-outline btn-sm">Edit</Link>
                        <button className="btn btn-danger btn-sm" onClick={() => deleteProduct(p._id)}>Delete</button>
                      </div>
                    </td>
                  </tr>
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
