import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api, errorMessage } from '../lib/api';

export default function ForgotPassword() {
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get('email')).trim();
    setBusy(true);
    setError('');
    try {
      await api('/auth/forgot-password', { method: 'POST', body: { email } });
      setSent(true);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="narrow auth">
      <h1 className="page-title">Reset your password</h1>
      {sent ? (
        <div className="card">
          <p role="status">If an account exists for that email, a password reset link has been sent.</p>
          <p className="muted">Check your inbox for the reset link. It expires after one hour.</p>
          <Link to="/login">Back to log in</Link>
        </div>
      ) : (
        <>
          <form className="form card" onSubmit={submit}>
            <p className="muted">Enter the email address on your account and we’ll send you a link to reset your password.</p>
            <div className="field">
              <label htmlFor="reset-email">Email</label>
              <input id="reset-email" name="email" type="email" autoComplete="email" required />
            </div>
            {error && <p className="notice notice--error" role="alert">{error}</p>}
            <button type="submit" className="btn btn--lg" disabled={busy}>
              {busy ? 'Sending…' : 'Send reset link'}
            </button>
          </form>
          <p className="muted"><Link to="/login">Back to log in</Link></p>
        </>
      )}
    </div>
  );
}
