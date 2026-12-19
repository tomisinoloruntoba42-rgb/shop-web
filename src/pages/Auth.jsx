import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../lib/api';
import { safeNext } from '../lib/format';
import PasswordInput from '../components/PasswordInput';

export default function Auth({ mode }) {
  const isRegister = mode === 'register';
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = safeNext(params.get('next'));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={next} replace />;

  async function submit(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError('');
    try {
      if (isRegister) await register(String(form.get('name')).trim(), String(form.get('email')).trim(), String(form.get('password')));
      else await login(String(form.get('email')).trim(), String(form.get('password')));
      navigate(next, { replace: true });
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  const other = `${isRegister ? '/login' : '/register'}${next !== '/' ? `?next=${encodeURIComponent(next)}` : ''}`;
  const forgot = `/forgot-password${next !== '/' ? `?next=${encodeURIComponent(next)}` : ''}`;

  return (
    <div className="narrow auth">
      <h1 className="page-title">{isRegister ? 'Create your account' : 'Log in'}</h1>
      <form className="form card" onSubmit={submit}>
        {isRegister && (
          <div className="field">
            <label htmlFor="name">Full name</label>
            <input id="name" name="name" type="text" autoComplete="name" required minLength="2" maxLength="80" />
          </div>
        )}
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" required />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <PasswordInput id="password" name="password" autoComplete={isRegister ? 'new-password' : 'current-password'} required minLength={isRegister ? 8 : 1} />
          {isRegister && <span className="field__hint">At least 8 characters.</span>}
        </div>
        {!isRegister && <div className="auth__forgot"><Link to={forgot}>Forgot your password?</Link></div>}
        {error && <p className="notice notice--error" role="alert">{error}</p>}
        <button type="submit" className="btn btn--lg" disabled={busy}>
          {busy ? 'Please wait…' : isRegister ? 'Create account' : 'Log in'}
        </button>
      </form>
      <p className="muted">
        {isRegister ? 'Already have an account?' : 'New here?'}{' '}
        <Link to={other}>{isRegister ? 'Log in' : 'Create an account'}</Link>
      </p>
    </div>
  );
}
