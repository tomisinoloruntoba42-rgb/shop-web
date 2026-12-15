import { Link, NavLink, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { STORE_NAME } from '../lib/config';
import { STAFF } from '../lib/roles';

function TagMark() {
  return (
    <svg className="brand__mark" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2.5 12 8.5 4.5H21.5v15H8.5z" fill="currentColor" />
      <circle cx="8.6" cy="12" r="1.6" fill="var(--forest)" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 5 5" />
    </svg>
  );
}

export default function Layout() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const q = location.pathname === '/' ? params.get('q') || '' : '';

  function onSearch(e) {
    e.preventDefault();
    const term = String(new FormData(e.currentTarget).get('q') || '').trim();
    navigate(term ? `/?q=${encodeURIComponent(term)}` : '/');
  }

  function onLogout() {
    logout();
    navigate('/');
  }

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header">
        <div className="container site-header__inner">
          <Link to="/" className="brand">
            <TagMark />
            <span>{STORE_NAME}</span>
          </Link>

          <form className="search" role="search" onSubmit={onSearch} key={q}>
            <label className="visually-hidden" htmlFor="site-search">Search products</label>
            <input id="site-search" name="q" type="search" defaultValue={q} placeholder="Search products" />
            <button type="submit" className="search__button" aria-label="Search"><SearchIcon /></button>
          </form>

          <nav className="account-nav" aria-label="Account">
            {user ? (
              <>
                {STAFF.includes(user.role) && <NavLink to="/admin">Admin</NavLink>}
                <NavLink to="/orders">Orders</NavLink>
                <NavLink to="/addresses">Addresses</NavLink>
                <button type="button" className="link-button" onClick={onLogout}>Log out</button>
              </>
            ) : (
              <>
                <NavLink to="/login">Log in</NavLink>
                <NavLink to="/register">Sign up</NavLink>
              </>
            )}
          </nav>

          <Link to="/cart" className="cart-button" aria-label={count > 0 ? `Cart, ${count} items` : 'Cart'}>
            <span>Cart</span>
            <span className="cart-count" key={count}>{count}</span>
          </Link>
        </div>
      </header>

      <main id="main" className="container main">
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container site-footer__inner">
          <span className="site-footer__name">{STORE_NAME}</span>
          <nav className="site-footer__links" aria-label="Information">
            <Link to="/delivery-returns">Delivery and returns</Link>
            <Link to="/privacy">Privacy</Link>
            <Link to="/terms">Terms</Link>
            <Link to="/contact">Contact</Link>
          </nav>
          <span className="site-footer__note">&copy; {new Date().getFullYear()} {STORE_NAME}. Payments are handled securely by Paystack.</span>
        </div>
      </footer>
    </>
  );
}
