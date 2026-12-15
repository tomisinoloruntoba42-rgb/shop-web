import { Link } from 'react-router-dom';
import { useFetch } from '../lib/useFetch';
import { formatDate, formatNaira } from '../lib/format';
import { ErrorState, Loading } from '../components/StateMessage';
import StatusPill from '../components/StatusPill';

export default function Orders() {
  const { data, error, reload } = useFetch('/orders/my-orders');
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!data) return <Loading />;

  const orders = data.data;
  return (
    <div>
      <h1 className="page-title">Your orders</h1>
      {orders.length === 0 ? (
        <div className="state">
          <p>You haven’t placed an order yet.</p>
          <Link to="/" className="btn">Browse products</Link>
        </div>
      ) : (
        <ul className="order-list">
          {orders.map((o) => {
            const units = o.items.reduce((sum, i) => sum + i.quantity, 0);
            return (
              <li key={o.id}>
                <Link to={`/orders/${o.id}`} className="order-row">
                  <span>
                    <strong>{formatDate(o.createdAt)}</strong>
                    <br /><span className="muted">{units} {units === 1 ? 'item' : 'items'}</span>
                  </span>
                  <StatusPill status={o.status} />
                  <strong>{formatNaira(o.total)}</strong>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
