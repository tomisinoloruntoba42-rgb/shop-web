import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { api, errorMessage } from '../lib/api';
import { useFetch } from '../lib/useFetch';
import { formatDate, formatNaira } from '../lib/format';
import { useCart } from '../context/CartContext';
import { ErrorState, Loading } from '../components/StateMessage';
import StatusPill from '../components/StatusPill';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const PAID_STATES = ['PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED'];

export default function OrderDetail() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const reference = params.get('reference') || params.get('trxref');
  const { clear } = useCart();
  const { data, error, reload } = useFetch(`/orders/${id}`);
  const [confirming, setConfirming] = useState(false);
  const [actionError, setActionError] = useState('');
  const [cancelling, setCancelling] = useState(false);

  // Arriving back from Paystack: ask the server to confirm the payment
  useEffect(() => {
    if (!reference) return undefined;
    let stopped = false;
    (async () => {
      setConfirming(true);
      for (let attempt = 0; attempt < 4 && !stopped; attempt += 1) {
        try {
          const r = await api(`/orders/${id}/verify-payment`, { method: 'POST' });
          if (r.status !== 'PENDING') {
            if (PAID_STATES.includes(r.status)) clear(); // paid, so the cart is no longer needed
            break;
          }
        } catch { /* try again shortly */ }
        await sleep(2500);
      }
      if (!stopped) { setConfirming(false); reload(); }
    })();
    return () => { stopped = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reference, id]);

  async function cancel() {
    if (!window.confirm('Cancel this order?')) return;
    setCancelling(true);
    setActionError('');
    try {
      await api(`/orders/${id}/cancel`, { method: 'POST' });
      reload();
    } catch (err) {
      setActionError(errorMessage(err));
    } finally {
      setCancelling(false);
    }
  }

  if (error?.status === 404) {
    return (
      <div className="state">
        <p>We couldn’t find that order.</p>
        <Link to="/orders" className="btn btn--ghost">Back to your orders</Link>
      </div>
    );
  }
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!data) return <Loading />;

  const order = data.data;
  const ship = order.shippingInfo;

  return (
    <div>
      <nav className="breadcrumb" aria-label="Breadcrumb"><Link to="/orders">Your orders</Link></nav>
      <h1 className="page-title">Order from {formatDate(order.createdAt)}</h1>

      {confirming && <p className="notice notice--warn" role="status">Confirming your payment…</p>}
      {!confirming && reference && PAID_STATES.includes(order.status) && (
        <p className="notice notice--ok" role="status">Payment received. Thank you!</p>
      )}
      {!confirming && reference && order.status === 'PENDING' && (
        <p className="notice notice--warn" role="status">We haven’t received your payment yet. If you paid, check back in a minute.</p>
      )}

      <p className="order-status"><StatusPill status={order.status} /> <span className="muted order-ref">Order reference {order.id.slice(-8).toUpperCase()}</span></p>

      <ul className="summary__lines order-items">
        {order.items.map((item) => (
          <li key={item.id} className="summary__row">
            <span>
              <Link to={`/products/${item.productId}`}>{item.product.name}</Link>
              <span className="muted"> — {item.quantity} × {formatNaira(item.unitPrice)}</span>
            </span>
            <span>{formatNaira(item.quantity * item.unitPrice)}</span>
          </li>
        ))}
        <li className="summary__row summary__total"><span>Total</span><strong>{formatNaira(order.total)}</strong></li>
      </ul>

      <section className="order-ship" aria-labelledby="ship-heading">
        <h2 id="ship-heading" className="section-title">Delivery address</h2>
        <p>
          {ship.fullName}<br />{ship.address}<br />{ship.city}, {ship.state}<br />{ship.phone}
        </p>
      </section>

      {order.status === 'PENDING' && (
        <div className="order-actions">
          {actionError && <p className="notice notice--error" role="alert">{actionError}</p>}
          <p className="muted">Unpaid orders are cancelled automatically after 30 minutes. You can also cancel it now.</p>
          <button type="button" className="btn btn--ghost" onClick={cancel} disabled={cancelling}>
            {cancelling ? 'Cancelling…' : 'Cancel order'}
          </button>
        </div>
      )}
    </div>
  );
}
