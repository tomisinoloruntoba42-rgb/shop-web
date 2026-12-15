import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useLiveCart } from '../lib/useLiveCart';
import { formatNaira } from '../lib/format';
import { DELIVERY_NOTE } from '../lib/config';
import ProductImage from '../components/ProductImage';
import QtyInput from '../components/QtyInput';

export default function Cart() {
  const { items, setQty, remove } = useCart();
  const { lines, total, loading, hasProblem } = useLiveCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="state">
        <h1 className="page-title">Your cart is empty</h1>
        <p>Add something you like and it will wait for you here.</p>
        <Link to="/" className="btn">Browse products</Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="page-title">Your cart</h1>
      <div className="cart">
        <ul className="cart__lines">
          {lines.map((line) => (
            <li key={line.productId} className={`cart-line${line.unavailable ? ' cart-line--off' : ''}`}>
              <Link to={`/products/${line.productId}`} className="cart-line__image">
                <ProductImage product={{ name: line.name, imageUrl: line.imageUrl }} size="thumb" />
              </Link>
              <div className="cart-line__body">
                <Link to={`/products/${line.productId}`} className="cart-line__name">{line.name}</Link>
                <span className="muted">{formatNaira(line.price)} each</span>
                {line.unavailable && <span className="notice notice--error">No longer available. Remove it to continue.</span>}
                {line.overStock && <span className="notice notice--warn">Only {line.stock} in stock. Lower the quantity to continue.</span>}
                <div className="cart-line__actions">
                  <QtyInput value={line.quantity} max={line.stock ?? 100} onChange={(n) => setQty(line.productId, n)} label={`Quantity of ${line.name}`} />
                  <button type="button" className="link-button" onClick={() => remove(line.productId)}>Remove</button>
                </div>
              </div>
              <strong className="cart-line__total">{line.unavailable ? '—' : formatNaira(line.price * line.quantity)}</strong>
            </li>
          ))}
        </ul>

        <aside className="summary" aria-label="Order summary">
          <h2 className="summary__title">Summary</h2>
          <p className="summary__row"><span>Total</span><strong>{loading ? '…' : formatNaira(total)}</strong></p>
          <p className="muted summary__note">Prices are confirmed again at checkout. {DELIVERY_NOTE}</p>
          <button type="button" className="btn btn--lg" disabled={loading || hasProblem} onClick={() => navigate('/checkout')}>
            Go to checkout
          </button>
        </aside>
      </div>
    </div>
  );
}
