import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import './css/AdminTable.css';

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/reviews', {
        params: { page, limit: 10, search },
      });
      setReviews(data.reviews || []);
      setPages(data.pages || 1);
      setTotal(data.total || 0);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load comments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [page, search]);

  const removeReview = async (id) => {
    if (!window.confirm('Delete this comment?')) return;
    try {
      await api.delete(`/admin/reviews/${id}`);
      toast.success('Comment deleted');
      fetchReviews();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete comment');
    }
  };

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Comments</h1>
          <p>{total} total comments</p>
        </div>
      </div>

      <div className="table-card">
        <div className="table-toolbar">
          <input
            className="form-input search-input"
            placeholder="Search comments..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>

        {loading ? (
          <div className="spinner" />
        ) : (
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Product</th>
                  <th>Rating</th>
                  <th>Comment</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {reviews.map((review) => (
                  <tr key={review._id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{review.user?.name || 'Unknown'}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{review.user?.email || '-'}</div>
                    </td>
                    <td>
                      {review.product?._id ? (
                        <Link to={`/product/${review.product.slug || review.product._id}`} target="_blank" rel="noreferrer">
                          {review.product?.name || '-'}
                        </Link>
                      ) : (
                        review.product?.name || '-'
                      )}
                    </td>
                    <td>{review.rating} / 5</td>
                    <td style={{ maxWidth: 360, whiteSpace: 'normal', lineHeight: 1.4 }}>{review.comment}</td>
                    <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {new Date(review.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <button className="btn btn-danger btn-sm" onClick={() => removeReview(review._id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pages > 1 && (
          <div className="pagination" style={{ padding: '16px 0' }}>
            {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
              <button key={p} className={`page-btn ${page === p ? 'active' : ''}`} onClick={() => setPage(p)}>
                {p}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
