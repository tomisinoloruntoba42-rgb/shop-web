import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api, errorMessage } from '../lib/api';
import { formatDate } from '../lib/format';
import { useAuth } from '../context/AuthContext';
import Stars from './Stars';

function ReviewForm({ productId, onPosted }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (!rating) { setError('Choose a rating from 1 to 5.'); return; }
    setBusy(true);
    setError('');
    try {
      await api(`/products/${productId}/reviews`, {
        method: 'POST',
        body: { rating, comment: comment.trim() || undefined },
      });
      setDone(true);
      onPosted();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  if (done) return <p className="notice notice--ok" role="status">Your review is posted.</p>;

  return (
    <form className="form review-form" onSubmit={submit}>
      <h3 className="form__title">Write a review</h3>
      <fieldset className="rating-input">
        <legend>Your rating</legend>
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className={`rating-input__option${rating === n ? ' rating-input__option--on' : ''}`}>
            <input type="radio" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} />
            <span>{n}</span>
          </label>
        ))}
      </fieldset>
      <div className="field">
        <label htmlFor="review-comment">Comment (optional)</label>
        <textarea id="review-comment" rows="3" maxLength="1000" value={comment} onChange={(e) => setComment(e.target.value)} />
      </div>
      {error && <p className="notice notice--error" role="alert">{error}</p>}
      <button type="submit" className="btn" disabled={busy}>{busy ? 'Posting…' : 'Post review'}</button>
    </form>
  );
}

export default function Reviews({ productId, onChanged }) {
  const { user } = useAuth();
  const location = useLocation();
  const [page, setPage] = useState(1);
  const [version, setVersion] = useState(0);
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ total: 0, totalPages: 1, rating: { average: null, count: 0 } });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    api(`/products/${productId}/reviews?page=${page}&limit=5`, { signal: controller.signal })
      .then((r) => {
        setItems((prev) => (page === 1 ? r.data : [...prev, ...r.data]));
        setMeta({ total: r.total, totalPages: r.totalPages, rating: r.rating });
        setError('');
      })
      .catch((e) => { if (e.name !== 'AbortError') setError(errorMessage(e)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [productId, page, version]);

  function posted() {
    setPage(1);
    setVersion((v) => v + 1);
    onChanged?.();
  }

  const { rating } = meta;
  return (
    <section className="reviews" aria-labelledby="reviews-title">
      <h2 id="reviews-title">Reviews</h2>
      {rating.count > 0 && (
        <p className="reviews__summary">
          <Stars value={rating.average} /> <strong>{rating.average}</strong> out of 5 from {rating.count} {rating.count === 1 ? 'review' : 'reviews'}
        </p>
      )}

      {error && <p className="notice notice--error" role="alert">{error}</p>}
      {!loading && !error && items.length === 0 && <p className="muted">No reviews yet. Buyers can be the first to write one.</p>}

      <ul className="review-list">
        {items.map((r) => (
          <li key={r.id} className="review">
            <div className="review__head">
              <Stars value={r.rating} />
              <strong>{r.reviewer}</strong>
              <span className="muted">{formatDate(r.createdAt)}</span>
            </div>
            {r.comment && <p className="review__text">{r.comment}</p>}
          </li>
        ))}
      </ul>

      {loading && <p className="muted" aria-busy="true">Loading reviews…</p>}
      {!loading && page < meta.totalPages && (
        <button type="button" className="btn btn--ghost" onClick={() => setPage((p) => p + 1)}>Show more reviews</button>
      )}

      <div className="reviews__write">
        {user ? (
          <ReviewForm productId={productId} onPosted={posted} />
        ) : (
          <p>
            <Link to={`/login?next=${encodeURIComponent(location.pathname)}`}>Log in</Link> to review a product you bought.
          </p>
        )}
      </div>
    </section>
  );
}
