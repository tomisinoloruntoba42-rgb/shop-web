import { Fragment, useState } from 'react';
import { api, errorMessage } from '../../lib/api';
import { useFetch } from '../../lib/useFetch';
import { formatDate, formatNaira, STATUS_LABELS } from '../../lib/format';
import Pagination from '../../components/Pagination';
import StatusPill from '../../components/StatusPill';
import { ErrorState, Loading } from '../../components/StateMessage';

// Orders move forward one step at a time
const NEXT = {
  PAID: { to: 'PROCESSING', label: 'Start preparing' },
  PROCESSING: { to: 'SHIPPED', label: 'Mark as shipped' },
  SHIPPED: { to: 'DELIVERED', label: 'Mark as delivered' },
};
const REFUNDABLE = ['PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED'];

function OrderPanel({ order, onChanged }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [reason, setReason] = useState('');
  const next = NEXT[order.status];
  const ship = order.shippingInfo;

  async function run(action) {
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const msg = await action();
      if (msg) setMessage(msg);
      onChanged();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  const advance = () => run(async () => {
    await api(`/admin/orders/${order.id}/status`, { method: 'PATCH', body: { status: next.to } });
    return `Order marked as ${STATUS_LABELS[next.to].toLowerCase()}.`;
  });

  const refund = () => {
    if (!window.confirm(`Refund ${formatNaira(order.total)} to ${order.user.name}? This can’t be undone.`)) return;
    run(async () => {
      const r = await api(`/admin/orders/${order.id}/refund`, { method: 'POST', body: { reason: reason.trim() || undefined } });
      return r.restocked
        ? 'Refund sent. The items were put back in stock.'
        : 'Refund sent. Stock was not changed because the order had already shipped.';
    });
  };

  return (
    <div className="panel">
      <div className="panel__cols">
        <div>
          <h3 className="panel__title">Items</h3>
          <ul className="summary__lines">
            {order.items.map((i) => (
              <li key={i.id} className="summary__row">
                <span>{i.quantity} × {i.product.name}</span>
                <span>{formatNaira(i.quantity * i.unitPrice)}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="panel__title">Deliver to</h3>
          <p className="panel__address">{ship.fullName}<br />{ship.address}<br />{ship.city}, {ship.state}<br />{ship.phone}</p>
        </div>
      </div>

      {message && <p className="notice notice--ok" role="status">{message}</p>}
      {error && <p className="notice notice--error" role="alert">{error}</p>}

      <div className="panel__actions">
        {next && (
          <button type="button" className="btn" onClick={advance} disabled={busy}>{next.label}</button>
        )}
        {REFUNDABLE.includes(order.status) && (
          <div className="refund">
            <label htmlFor={`reason-${order.id}`} className="visually-hidden">Reason for the refund</label>
            <input id={`reason-${order.id}`} type="text" maxLength="200" placeholder="Reason (optional)" value={reason} onChange={(e) => setReason(e.target.value)} />
            <button type="button" className="btn btn--danger" onClick={refund} disabled={busy}>Refund order</button>
          </div>
        )}
        {!next && !REFUNDABLE.includes(order.status) && <p className="muted">No actions available for this order.</p>}
      </div>
    </div>
  );
}

export default function AdminOrders() {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState(null);

  const query = new URLSearchParams({ page: String(page), limit: '15' });
  if (status) query.set('status', status);
  const { data, error, reload } = useFetch(`/admin/orders?${query}`);

  return (
    <section aria-labelledby="orders-title">
      <div className="admin-bar">
        <h2 id="orders-title" className="section-title section-title--flush">Orders</h2>
        <label className="sort">
          <span>Show</span>
          <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); setOpenId(null); }}>
            <option value="">All orders</option>
            {Object.entries(STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      </div>

      {error && <ErrorState error={error} onRetry={reload} />}
      {!data && !error && <Loading />}
      {data && data.data.length === 0 && <p className="muted">No orders to show.</p>}

      {data && data.data.length > 0 && (
        <>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col">Customer</th>
                  <th scope="col">Items</th>
                  <th scope="col">Total</th>
                  <th scope="col">Status</th>
                  <th scope="col"><span className="visually-hidden">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {data.data.map((o) => {
                  const open = openId === o.id;
                  return (
                    <Fragment key={o.id}>
                      <tr>
                        <td>{formatDate(o.createdAt)}</td>
                        <td>{o.user.name}<br /><span className="muted">{o.user.email}</span></td>
                        <td>{o.items.reduce((sum, i) => sum + i.quantity, 0)}</td>
                        <td>{formatNaira(o.total)}</td>
                        <td><StatusPill status={o.status} /></td>
                        <td>
                          <button type="button" className="link-button" aria-expanded={open} onClick={() => setOpenId(open ? null : o.id)}>
                            {open ? 'Close' : 'Open'}
                          </button>
                        </td>
                      </tr>
                      {open && (
                        <tr className="table__detail">
                          <td colSpan={6}><OrderPanel order={o} onChanged={reload} /></td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination page={page} totalPages={data.totalPages} onPage={(n) => { setPage(n); setOpenId(null); }} />
        </>
      )}
    </section>
  );
}
