import { useState } from 'react';
import { api, errorMessage } from '../lib/api';
import { useFetch } from '../lib/useFetch';
import { useAuth } from '../context/AuthContext';
import { ErrorState, Loading } from '../components/StateMessage';

const EMPTY = { fullName: '', phone: '', address: '', city: '', state: '' };

export default function Addresses() {
  const { user } = useAuth();
  const { data, error, reload } = useFetch('/addresses');
  const [form, setForm] = useState({ ...EMPTY, fullName: user?.name || '' });
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');

  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!data) return <Loading />;
  const addresses = data.data;

  const onField = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  async function add(e) {
    e.preventDefault();
    setBusy(true);
    setFormError('');
    try {
      const body = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim()]));
      await api('/addresses', { method: 'POST', body });
      setForm({ ...EMPTY, fullName: user?.name || '' });
      reload();
    } catch (err) {
      setFormError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function run(path, method) {
    setActionError('');
    try {
      await api(path, { method });
      reload();
    } catch (err) {
      setActionError(errorMessage(err));
    }
  }

  const field = (name, label, props = {}) => (
    <div className="field">
      <label htmlFor={`new-${name}`}>{label}</label>
      <input id={`new-${name}`} name={name} value={form[name]} onChange={onField} required {...props} />
    </div>
  );

  return (
    <div>
      <h1 className="page-title">Your addresses</h1>
      {actionError && <p className="notice notice--error" role="alert">{actionError}</p>}

      {addresses.length === 0 ? (
        <p className="muted">You haven’t saved an address yet.</p>
      ) : (
        <ul className="address-cards">
          {addresses.map((a) => (
            <li key={a.id} className="address-card">
              <p>
                <strong>{a.fullName}</strong>{a.isDefault && <span className="pill pill--paid">Default</span>}
                <br />{a.address}<br />{a.city}, {a.state}<br /><span className="muted">{a.phone}</span>
              </p>
              <div className="address-card__actions">
                {!a.isDefault && <button type="button" className="link-button" onClick={() => run(`/addresses/${a.id}/default`, 'POST')}>Make default</button>}
                <button type="button" className="link-button link-button--danger" onClick={() => { if (window.confirm('Delete this address?')) run(`/addresses/${a.id}`, 'DELETE'); }}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <h2 className="section-title">Add an address</h2>
      <form className="form narrow" onSubmit={add}>
        {field('fullName', 'Full name', { autoComplete: 'name', minLength: 2, maxLength: 100 })}
        {field('phone', 'Phone number', { autoComplete: 'tel', type: 'tel', minLength: 7, maxLength: 20 })}
        {field('address', 'Street address', { autoComplete: 'street-address', minLength: 5, maxLength: 200 })}
        <div className="field-row">
          {field('city', 'City', { autoComplete: 'address-level2', minLength: 2, maxLength: 80 })}
          {field('state', 'State', { autoComplete: 'address-level1', minLength: 2, maxLength: 80 })}
        </div>
        {formError && <p className="notice notice--error" role="alert">{formError}</p>}
        <button type="submit" className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save address'}</button>
      </form>
    </div>
  );
}
