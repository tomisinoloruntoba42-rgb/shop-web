import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="state">
      <h1 className="page-title">Page not found</h1>
      <p>The page you’re looking for doesn’t exist or has moved.</p>
      <Link to="/" className="btn">Back to the store</Link>
    </div>
  );
}
