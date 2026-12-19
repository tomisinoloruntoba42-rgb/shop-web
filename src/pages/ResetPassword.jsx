import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api, errorMessage } from '../lib/api';
import PasswordInput from '../components/PasswordInput';

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const [error, setError] = useState('');
  const [reset, setReset] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const password = String(form.get('password'));
    const confirmation = String(form.get('confirm-password'));
    if (password !== confirmation) {
      setError('The passwords do not match.');
      return;
    }

    setBusy(true);
    setError('');
    try {
      await api('/auth/reset-password', { method: 'POST', body: { token, password } });
      setReset(true);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="narrow auth">
      <h1 className="page-title">Choose a new password</h1>
      {!token ? (
        <div className="card">
          <p className="notice notice--error" role="alert">This password reset link is incomplete.</p>
          <Link to="/forgot-password">Request a new reset link</Link>
        </div>
      ) : reset ? (
        <div className="card">
          <p className="notice notice--ok" role="status">Your password has been reset. You can now log in.</p>
          <Link to="/login">Log in</Link>
        </div>
      ) : (
        <form className="form card" onSubmit={submit}>
          <p className="muted">Choose a new password for your account.</p>
          <div className="field">
            <label htmlFor="new-password">New password</label>
            <PasswordInput id="new-password" name="password" autoComplete="new-password" required minLength="8" maxLength="100" />
            <span className="field__hint">Use 8–100 characters.</span>
          </div>
          <div className="field">
            <label htmlFor="confirm-password">Confirm new password</label>
            <PasswordInput id="confirm-password" name="confirm-password" autoComplete="new-password" required minLength="8" maxLength="100" />
          </div>
          {error && <p className="notice notice--error" role="alert">{error}</p>}
          <button type="submit" className="btn btn--lg" disabled={busy}>
            {busy ? 'Saving…' : 'Set new password'}
          </button>
        </form>
      )}
      {!reset && token && <p className="muted"><Link to="/login">Back to log in</Link></p>}
    </div>
  );
}
