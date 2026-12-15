import { useEffect, useState } from 'react';
import { errorMessage } from '../lib/api';

export function Loading({ label = 'Loading…' }) {
  // On free hosting the server sleeps when nobody is using it, and the first visit wakes it up
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 6000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="state" aria-busy="true">
      <p>{label}</p>
      {slow && <p className="muted">The store is waking up. This can take up to a minute the first time, then it is fast.</p>}
    </div>
  );
}

export function ErrorState({ error, onRetry }) {
  return (
    <div className="state state--error" role="alert">
      <p>{errorMessage(error)}</p>
      {onRetry && <button type="button" className="btn btn--ghost" onClick={onRetry}>Try again</button>}
    </div>
  );
}
