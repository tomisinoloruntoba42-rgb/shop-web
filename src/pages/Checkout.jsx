import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api, errorMessage } from '../lib/api';
import { useFetch } from '../lib/useFetch';
import { useLiveCart } from '../lib/useLiveCart';
import { formatNaira } from '../lib/format';
import { DELIVERY_NOTE } from '../lib/config';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ErrorState, Loading } from '../components/StateMessage';

function AddressFields({ values, onChange }) {
  const field = (name, label, props = {}) => (
    <div className="field">
      <label htmlFor={`addr-${name}`}>{label}</label>
      <input id={`addr-${name}`} name={name} value={values[name]} onChange={onChange} required {...props} />
    </div>
  );
  return (
    <>
      {field('fullName', 'Full name', { autoComplete: 'name', minLength: 2, maxLength: 100 })}
      {field('phone', 'Phone number', { autoComplete: 'tel', type: 'tel', minLength: 7, maxLength: 20 })}
      {field('address', 'Street address', { autoComplete: 'street-address', minLength: 5, maxLength: 200 })}
      <div className="field-row">
        {field('city', 'City', { autoComplete: 'address-level2', minLength: 2, maxLength: 80 })}
        {field('state', 'State', { autoComplete: 'address-level1', minLength: 2, maxLength: 80 })}
      </div>
    </>
  );
}

export default function Checkout() {
  const { user } = useAuth();
  const { items } = useCart();
  const { lines, total, loading: cartLoading, hasProblem } = useLiveCart();
  const addresses = useFetch('/addresses');
  const [selectedId, setSelectedId] = useState('');
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ fullName: user?.name || '', phone: '', address: '', city: '', state: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (items.length === 0) {
    return (
      <div className="state">
        <h1 className="page-title">Your cart is empty</h1>
        <Link to="/" className="btn">Browse products</Link>
      </div>
    );
  }
  if (addresses.error) return <ErrorState error={addresses.error} onRetry={addresses.reload} />;
  if (!addresses.data) return <Loading />;

  const saved = addresses.data.data;
  const showForm = adding || saved.length === 0;
  // Pick the default address until the person chooses another
  const activeId = selectedId || saved.find((a) => a.isDefault)?.id || saved[0]?.id || '';

  const onField = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  async function pay(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      let addressId = activeId;
      if (showForm) {
        const r = await api('/addresses', { method: 'POST', body: Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim()])) });
        addressId = r.data.id;
        // Remember it, so a retry after an error doesn't save a duplicate
        setSelectedId(addressId);
        setAdding(false);
        addresses.reload();
      }
      const r = await api('/checkout', {
        method: 'POST',
        body: { items: items.map(({ productId, quantity }) => ({ productId, quantity })), addressId },
      });
      window.location.assign(r.paymentUrl); // on to Paystack
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <div>
      <h1 className="page-title">Checkout</h1>
      <form className="checkout" onSubmit={pay}>
        <section className="checkout__main" aria-labelledby="ship-title">
          <h2 id="ship-title" className="section-title">Delivery address</h2>

          {!showForm && (
            <fieldset className="address-list">
              <legend className="visually-hidden">Choose a saved address</legend>
              {saved.map((a) => (
                <label key={a.id} className={`address-option${activeId === a.id ? ' address-option--on' : ''}`}>
                  <input type="radio" name="address" value={a.id} checked={activeId === a.id} onChange={() => setSelectedId(a.id)} />
                  <span>
                    <strong>{a.fullName}</strong>
                    <br />{a.address}, {a.city}, {a.state}
                    <br /><span className="muted">{a.phone}</span>
                  </span>
                </label>
              ))}
              <button type="button" className="link-button" onClick={() => setAdding(true)}>Use a different address</button>
            </fieldset>
          )}

          {showForm && (
            <div className="form">
              <AddressFields values={form} onChange={onField} />
              <p className="muted">This address is saved to your account for next time.</p>
              {saved.length > 0 && (
                <button type="button" className="link-button" onClick={() => setAdding(false)}>Use a saved address instead</button>
              )}
            </div>
          )}
        </section>

        <aside className="summary" aria-label="Order summary">
          <h2 className="summary__title">Your order</h2>
          <ul className="summary__lines">
            {lines.map((l) => (
              <li key={l.productId} className="summary__row">
                <span>{l.quantity} × {l.name}</span>
                <span>{l.unavailable ? 'Unavailable' : formatNaira(l.price * l.quantity)}</span>
              </li>
            ))}
          </ul>
          <p className="summary__row summary__total"><span>Total</span><strong>{cartLoading ? '…' : formatNaira(total)}</strong></p>
          {hasProblem && <p className="notice notice--warn">Something in your cart changed. <Link to="/cart">Review your cart</Link></p>}
          {error && <p className="notice notice--error" role="alert">{error}</p>}
          <button type="submit" className="btn btn--lg" disabled={busy || cartLoading || hasProblem}>
            {busy ? 'Taking you to payment…' : `Pay ${cartLoading ? '' : formatNaira(total)}`}
          </button>
          <p className="muted summary__note">{DELIVERY_NOTE}</p>
          <p className="muted summary__note">You will pay securely on Paystack. By paying you agree to our <Link to="/terms">Terms</Link> and <Link to="/delivery-returns">Delivery and returns</Link>.</p>
        </aside>
      </form>
    </div>
  );
}
