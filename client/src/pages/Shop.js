import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../utils/api';
import ProductCard from '../components/common/ProductCard';
import './css/Shop.css';

const CATEGORIES = ['Rose', 'Tulip', 'Lily', 'Sunflower', 'Orchid', 'Daisy', 'Carnation', 'Marigold', 'Lavender', 'Bouquet', 'Exotic', 'Seasonal'];
const OCCASIONS = ['Birthday', 'Wedding', 'Anniversary', 'Valentine', 'Funeral', 'Graduation', 'General'];
const SORT_OPTIONS = [
  { value: '', label: 'Latest' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'popular', label: 'Most Popular' },
];

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    occasion: searchParams.get('occasion') || '',
    sort: '',
    search: '',
    minPrice: '',
    maxPrice: '',
    page: 1
  });

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.category) params.category = filters.category;
      if (filters.occasion) params.occasion = filters.occasion;
      if (filters.sort) params.sort = filters.sort;
      if (filters.search) params.search = filters.search;
      if (filters.minPrice) params.minPrice = filters.minPrice;
      if (filters.maxPrice) params.maxPrice = filters.maxPrice;
      params.page = filters.page;
      params.limit = 12;

      const { data } = await api.get('/products', { params });
      setProducts(data.products);
      setTotal(data.total);
      setPages(data.pages);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const updateFilter = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value, page: 1 }));
  };

  const resetFilters = () => {
    setFilters({ category: '', occasion: '', sort: '', search: '', minPrice: '', maxPrice: '', page: 1 });
    setSearchParams({});
  };

  return (
    <div className="page shop-page">
      <div className="container">
        <div className="shop-header">
          <div>
            <h1 className="section-title">🌸 Our Flowers</h1>
            <p className="section-subtitle">{total} flowers available</p>
          </div>
          <div className="shop-controls">
            <input
              type="text"
              className="form-input search-input"
              placeholder="Search flowers..."
              value={filters.search}
              onChange={e => updateFilter('search', e.target.value)}
            />
            <select className="form-input sort-select" value={filters.sort} onChange={e => updateFilter('sort', e.target.value)}>
              {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <button className="btn btn-outline btn-sm filter-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
              ⚙️ Filters
            </button>
          </div>
        </div>

        <div className="shop-layout">
          <aside className={`shop-sidebar ${sidebarOpen ? 'open' : ''}`}>
            <div className="sidebar-section">
              <h4>Category</h4>
              <div className="filter-list">
                <label className={`filter-option ${filters.category === '' ? 'active' : ''}`}>
                  <input type="radio" name="category" value="" checked={filters.category === ''} onChange={() => updateFilter('category', '')} />
                  All Categories
                </label>
                {CATEGORIES.map(cat => (
                  <label key={cat} className={`filter-option ${filters.category === cat ? 'active' : ''}`}>
                    <input type="radio" name="category" value={cat} checked={filters.category === cat} onChange={() => updateFilter('category', cat)} />
                    {cat}
                  </label>
                ))}
              </div>
            </div>

            <div className="sidebar-section">
              <h4>Occasion</h4>
              <div className="filter-list">
                <label className={`filter-option ${filters.occasion === '' ? 'active' : ''}`}>
                  <input type="radio" name="occasion" value="" checked={filters.occasion === ''} onChange={() => updateFilter('occasion', '')} />
                  All Occasions
                </label>
                {OCCASIONS.map(occ => (
                  <label key={occ} className={`filter-option ${filters.occasion === occ ? 'active' : ''}`}>
                    <input type="radio" name="occasion" value={occ} checked={filters.occasion === occ} onChange={() => updateFilter('occasion', occ)} />
                    {occ}
                  </label>
                ))}
              </div>
            </div>

            <div className="sidebar-section">
              <h4>Price Range (₹)</h4>
              <div className="price-range">
                <input type="number" className="form-input" placeholder="Min" value={filters.minPrice} onChange={e => updateFilter('minPrice', e.target.value)} />
                <span>–</span>
                <input type="number" className="form-input" placeholder="Max" value={filters.maxPrice} onChange={e => updateFilter('maxPrice', e.target.value)} />
              </div>
            </div>

            <button className="btn btn-outline btn-full" onClick={resetFilters}>Reset Filters</button>
          </aside>

          <div className="shop-main">
            {loading ? (
              <div className="spinner" />
            ) : products.length === 0 ? (
              <div className="empty-state">
                <div className="icon">🌷</div>
                <h3>No flowers found</h3>
                <p>Try adjusting your filters</p>
                <button className="btn btn-primary" onClick={resetFilters}>Clear Filters</button>
              </div>
            ) : (
              <>
                <div className="product-grid">
                  {products.map(p => <ProductCard key={p._id} product={p} />)}
                </div>

                {pages > 1 && (
                  <div className="pagination">
                    <button className="page-btn" onClick={() => setFilters(f => ({ ...f, page: Math.max(1, f.page - 1) }))} disabled={filters.page === 1}>‹</button>
                    {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
                      <button key={p} className={`page-btn ${filters.page === p ? 'active' : ''}`} onClick={() => setFilters(f => ({ ...f, page: p }))}>{p}</button>
                    ))}
                    <button className="page-btn" onClick={() => setFilters(f => ({ ...f, page: Math.min(pages, f.page + 1) }))} disabled={filters.page === pages}>›</button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
