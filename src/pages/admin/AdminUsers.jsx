import { useState } from 'react';
import { api, errorMessage } from '../../lib/api';
import { useFetch } from '../../lib/useFetch';
import { formatDate } from '../../lib/format';
import { RANK, ROLE_LABELS } from '../../lib/roles';
import { useAuth } from '../../context/AuthContext';
import Pagination from '../../components/Pagination';
import { ErrorState, Loading } from '../../components/StateMessage';

export default function AdminUsers() {
  const { user: me } = useAuth();
  const [q, setQ] = useState('');
  const [role, setRole] = useState('');
  const [page, setPage] = useState(1);
  const [problem, setProblem] = useState('');
  const [message, setMessage] = useState('');

  const query = new URLSearchParams({ page: String(page), limit: '15' });
  if (q) query.set('q', q);
  if (role) query.set('role', role);
  const { data, error, reload } = useFetch(`/admin/users?${query}`);

  // You can only manage people below your own level (the server checks this too)
  const canManage = (u) => u.id !== me.id && RANK[u.role] < RANK[me.role];
  const isSuper = me.role === 'SUPER_ADMIN';

  async function run(action, done) {
    setProblem('');
    setMessage('');
    try {
      await action();
      setMessage(done);
      reload();
    } catch (err) {
      setProblem(errorMessage(err));
    }
  }

  function toggleBan(u) {
    const verb = u.isBanned ? 'Unban' : 'Ban';
    if (!window.confirm(`${verb} ${u.name}?`)) return;
    run(() => api(`/admin/users/${u.id}/ban`, { method: 'PATCH', body: { banned: !u.isBanned } }), `${u.name} was ${u.isBanned ? 'unbanned' : 'banned'}.`);
  }

  function changeRole(u, newRole) {
    if (newRole === u.role) return;
    if (!window.confirm(`Change ${u.name} from ${ROLE_LABELS[u.role]} to ${ROLE_LABELS[newRole]}?`)) return;
    run(() => api(`/admin/users/${u.id}/role`, { method: 'PATCH', body: { role: newRole } }), `${u.name} is now ${ROLE_LABELS[newRole]}.`);
  }

  function onSearch(e) {
    e.preventDefault();
    setQ(String(new FormData(e.currentTarget).get('q') || '').trim());
    setPage(1);
  }

  return (
    <section aria-labelledby="users-title">
      <div className="admin-bar">
        <h2 id="users-title" className="section-title section-title--flush">Users</h2>
      </div>

      <div className="admin-filters">
        <form className="search search--light" role="search" onSubmit={onSearch}>
          <label className="visually-hidden" htmlFor="admin-user-search">Search users</label>
          <input id="admin-user-search" name="q" type="search" placeholder="Search by name or email" defaultValue={q} />
          <button type="submit" className="btn btn--ghost">Search</button>
        </form>
        <label className="sort">
          <span>Role</span>
          <select value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }}>
            <option value="">Everyone</option>
            {Object.entries(ROLE_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      </div>

      {message && <p className="notice notice--ok" role="status">{message}</p>}
      {problem && <p className="notice notice--error" role="alert">{problem}</p>}
      {error && <ErrorState error={error} onRetry={reload} />}
      {!data && !error && <Loading />}
      {data && data.data.length === 0 && <p className="muted">No users found.</p>}

      {data && data.data.length > 0 && (
        <>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Role</th>
                  <th scope="col">Status</th>
                  <th scope="col">Joined</th>
                  <th scope="col"><span className="visually-hidden">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {data.data.map((u) => (
                  <tr key={u.id}>
                    <td>{u.name}{u.id === me.id && <span className="muted"> (you)</span>}<br /><span className="muted">{u.email}</span></td>
                    <td>
                      {isSuper && u.id !== me.id ? (
                        <>
                          <label className="visually-hidden" htmlFor={`role-${u.id}`}>Role of {u.name}</label>
                          <select id={`role-${u.id}`} className="select-small" value={u.role} onChange={(e) => changeRole(u, e.target.value)}>
                            {Object.entries(ROLE_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                          </select>
                        </>
                      ) : ROLE_LABELS[u.role]}
                    </td>
                    <td><span className={`pill ${u.isBanned ? 'pill--cancelled' : 'pill--paid'}`}>{u.isBanned ? 'Banned' : 'Active'}</span></td>
                    <td>{formatDate(u.createdAt)}</td>
                    <td className="table__actions">
                      {canManage(u) && (
                        <button type="button" className={`link-button${u.isBanned ? '' : ' link-button--danger'}`} onClick={() => toggleBan(u)}>
                          {u.isBanned ? 'Unban' : 'Ban'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} totalPages={data.totalPages} onPage={setPage} />
        </>
      )}
    </section>
  );
}
