import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { MANAGERS } from '../../lib/roles';

export default function AdminLayout() {
  const { user } = useAuth();
  const isManager = MANAGERS.includes(user.role);
  return (
    <div>
      <h1 className="page-title">Store admin</h1>
      <nav className="admin-nav" aria-label="Admin">
        <NavLink to="/admin/orders">Orders</NavLink>
        {isManager && (
          <>
            <NavLink to="/admin/products">Products</NavLink>
            <NavLink to="/admin/categories">Categories</NavLink>
            <NavLink to="/admin/users">Users</NavLink>
          </>
        )}
        {user.role === 'SUPER_ADMIN' && <NavLink to="/admin/activity">Activity</NavLink>}
      </nav>
      <Outlet />
    </div>
  );
}
