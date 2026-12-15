import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useFetch } from '../lib/useFetch';
import { formatNaira, nairaToKobo } from '../lib/format';
import ProductTile from '../components/ProductTile';
import Pagination from '../components/Pagination';
import { ErrorState, Loading } from '../components/StateMessage';

const SORTS = [
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
];

export default function Catalog() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const categoryId = params.get('category') || '';
  const rawSort = params.get('sort') || 'newest';
  const sort = SORTS.some((s) => s.value === rawSort) ? rawSort : 'newest';
  const page = Math.max(1, parseInt(params.get('page') || '1', 10) || 1);
  const min = params.get('min') || '';
  const max = params.get('max') || '';

  const query = useMemo(() => {
    const p = new URLSearchParams({ sort, page: String(page), limit: '12' });
    if (q) p.set('q', q);
    if (categoryId) p.set('categoryId', categoryId);
    const lo = nairaToKobo(min);
    const hi = nairaToKobo(max);
    if (lo !== null) p.set('minPrice', String(lo));
    if (hi !== null) p.set('maxPrice', String(hi));
    return p.toString();
  }, [q, categoryId, sort, page, min, max]);

  const products = useFetch(`/products?${query}`);
  const categories = useFetch('/categories');

  // Change filters; going to a different filter always starts again at page 1
  function update(changes) {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value === '' || value == null) next.delete(key);
      else next.set(key, String(value));
    }
    if (!('page' in changes)) next.delete('page');
    setParams(next);
  }

  function applyPrice(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    update({ min: String(form.get('min') || '').trim(), max: String(form.get('max') || '').trim() });
    e.currentTarget.closest('details')?.removeAttribute('open');
  }

  const hasFilters = Boolean(q || categoryId || min || max);
  const list = products.data?.data ?? [];
  const lo = nairaToKobo(min);
  const hi = nairaToKobo(max);
  const priceLabel = lo !== null || hi !== null
    ? `${lo !== null ? formatNaira(lo) : 'Any'} to ${hi !== null ? formatNaira(hi) : 'any'}`
    : 'Any price';

  return (
    <div>
      <div className="catalog__head">
        <div>
          <h1 id="catalog-title" className="page-title">{q ? `Results for “${q}”` : 'All products'}</h1>
          {products.data && <p className="muted catalog__count">{products.data.total} {products.data.total === 1 ? 'product' : 'products'}</p>}
        </div>
        <label className="sort">
          <span>Sort by</span>
          <select value={sort} onChange={(e) => update({ sort: e.target.value === 'newest' ? '' : e.target.value })}>
            {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </label>
      </div>

      <div className="catalog__filters">
        <ul className="tags" aria-label="Categories">
          <li>
            <button type="button" className={`tag-chip${!categoryId ? ' tag-chip--on' : ''}`} aria-pressed={!categoryId} onClick={() => update({ category: '' })}>
              <span className="tag-chip__shape">All</span>
            </button>
          </li>
          {(categories.data?.data ?? []).map((c) => (
            <li key={c.id}>
              <button type="button" className={`tag-chip${categoryId === c.id ? ' tag-chip--on' : ''}`} aria-pressed={categoryId === c.id} onClick={() => update({ category: c.id })}>
                <span className="tag-chip__shape">{c.name}</span>
              </button>
            </li>
          ))}
        </ul>

        <details className="menu">
          <summary className={lo !== null || hi !== null ? 'menu__summary menu__summary--on' : 'menu__summary'}>Price: {priceLabel}</summary>
          <form className="menu__panel" onSubmit={applyPrice} key={`${min}|${max}`}>
            <div className="price-filter__row">
              <label className="visually-hidden" htmlFor="price-min">Lowest price in naira</label>
              <input id="price-min" name="min" type="number" min="0" inputMode="numeric" placeholder="Lowest (₦)" defaultValue={min} />
              <label className="visually-hidden" htmlFor="price-max">Highest price in naira</label>
              <input id="price-max" name="max" type="number" min="0" inputMode="numeric" placeholder="Highest (₦)" defaultValue={max} />
            </div>
            <button type="submit" className="btn">Apply</button>
          </form>
        </details>
      </div>

      <section aria-labelledby="catalog-title">
        {products.error && <ErrorState error={products.error} onRetry={products.reload} />}
        {products.loading && list.length === 0 && !products.error && <Loading label="Loading products…" />}

        {!products.error && !products.loading && list.length === 0 && (
          <div className="state">
            <p>No products match your search.</p>
            {hasFilters && (
              <button type="button" className="btn btn--ghost" onClick={() => setParams(new URLSearchParams())}>Clear filters</button>
            )}
          </div>
        )}

        {list.length > 0 && (
          <>
            <ul className={`grid${products.loading ? ' grid--busy' : ''}`}>
              {list.map((p) => <ProductTile key={p.id} product={p} />)}
            </ul>
            <Pagination page={page} totalPages={products.data.totalPages} onPage={(n) => update({ page: n })} />
          </>
        )}
      </section>
    </div>
  );
}
