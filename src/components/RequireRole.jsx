import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loading } from './StateMessage';

export default function RequireRole({ roles, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Loading />;
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname)}`} replace />;
  if (!roles.includes(user.role)) {
    return (
      <div className="state">
        <h1 className="page-title">No access</h1>
        <p>Your account doesn’t have permission to open this page.</p>
        <Link to="/" className="btn btn--ghost">Back to the store</Link>
      </div>
    );
  }
  return children;
}
