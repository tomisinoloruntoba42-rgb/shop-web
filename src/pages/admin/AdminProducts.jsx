import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api, errorMessage } from '../../lib/api';
import { useFetch } from '../../lib/useFetch';
import { formatNaira } from '../../lib/format';
import Pagination from '../../components/Pagination';
import { ErrorState, Loading } from '../../components/StateMessage';

export default function AdminProducts() {
  const [q, setQ] = useState('');
  const [active, setActive] = useState('');
  const [page, setPage] = useState(1);
  const [actionError, setActionError] = useState('');

  const query = new URLSearchParams({ page: String(page), limit: '15' });
  if (q) query.set('q', q);
  if (active) query.set('active', active);
  const { data, error, reload } = useFetch(`/admin/products?${query}`);

  async function setVisible(product, visible) {
    setActionError('');
    try {
      if (visible) await api(`/products/${product.id}`, { method: 'PUT', body: { isActive: true } });
      else await api(`/products/${product.id}`, { method: 'DELETE' });
      reload();
    } catch (err) {
      setActionError(errorMessage(err));
    }
  }

  function onSearch(e) {
    e.preventDefault();
    setQ(String(new FormData(e.currentTarget).get('q') || '').trim());
    setPage(1);
  }

  return (
    <section aria-labelledby="products-title">
      <div className="admin-bar">
        <h2 id="products-title" className="section-title section-title--flush">Products</h2>
        <Link to="/admin/products/new" className="btn">Add product</Link>
      </div>

      <div className="admin-filters">
        <form className="search search--light" role="search" onSubmit={onSearch}>
          <label className="visually-hidden" htmlFor="admin-product-search">Search products</label>
          <input id="admin-product-search" name="q" type="search" placeholder="Search by name" defaultValue={q} />
          <button type="submit" className="btn btn--ghost">Search</button>
        </form>
        <label className="sort">
          <span>Show</span>
          <select value={active} onChange={(e) => { setActive(e.target.value); setPage(1); }}>
            <option value="">All products</option>
            <option value="true">Visible in the store</option>
            <option value="false">Hidden</option>
          </select>
        </label>
      </div>

      {actionError && <p className="notice notice--error" role="alert">{actionError}</p>}
      {error && <ErrorState error={error} onRetry={reload} />}
      {!data && !error && <Loading />}
      {data && data.data.length === 0 && <p className="muted">No products found.</p>}

      {data && data.data.length > 0 && (
        <>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Product</th>
                  <th scope="col">Price</th>
                  <th scope="col">In stock</th>
                  <th scope="col">Category</th>
                  <th scope="col">Status</th>
                  <th scope="col"><span className="visually-hidden">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {data.data.map((p) => (
                  <tr key={p.id}>
                    <td><Link to={`/admin/products/${p.id}`}>{p.name}</Link></td>
                    <td>{formatNaira(p.price)}</td>
                    <td className={p.stock === 0 ? 'text-bad' : p.stock <= 5 ? 'text-warn' : ''}>{p.stock}</td>
                    <td>{p.category?.name ?? <span className="muted">None</span>}</td>
                    <td><span className={`pill ${p.isActive ? 'pill--paid' : 'pill--cancelled'}`}>{p.isActive ? 'Visible' : 'Hidden'}</span></td>
                    <td className="table__actions">
                      <Link to={`/admin/products/${p.id}`}>Edit</Link>
                      {p.isActive
                        ? <button type="button" className="link-button" onClick={() => setVisible(p, false)}>Hide</button>
                        : <button type="button" className="link-button" onClick={() => setVisible(p, true)}>Show in store</button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} totalPages={data.totalPages} onPage={setPage} />
        </>
      )}
    </section>
  );
}
