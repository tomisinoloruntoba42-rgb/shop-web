import { useState } from 'react';
import { useFetch } from '../../lib/useFetch';
import { formatDateTime } from '../../lib/format';
import { ACTION_LABELS, describeEntry } from '../../lib/audit';
import { ROLE_LABELS } from '../../lib/roles';
import Pagination from '../../components/Pagination';
import { ErrorState, Loading } from '../../components/StateMessage';

export default function AdminActivity() {
  const [action, setAction] = useState('');
  const [page, setPage] = useState(1);

  const query = new URLSearchParams({ page: String(page), limit: '25' });
  if (action) query.set('action', action);
  const { data, error, reload } = useFetch(`/admin/audit?${query}`);

  return (
    <section aria-labelledby="activity-title">
      <div className="admin-bar">
        <div>
          <h2 id="activity-title" className="section-title section-title--flush">Activity</h2>
          <p className="muted">Who did what in the admin area. Entries can’t be edited or deleted.</p>
        </div>
        <label className="sort">
          <span>Show</span>
          <select value={action} onChange={(e) => { setAction(e.target.value); setPage(1); }}>
            <option value="">Everything</option>
            {Object.entries(ACTION_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      </div>

      {error && <ErrorState error={error} onRetry={reload} />}
      {!data && !error && <Loading />}
      {data && data.data.length === 0 && <p className="muted">Nothing recorded yet.</p>}

      {data && data.data.length > 0 && (
        <>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">When</th>
                  <th scope="col">Who</th>
                  <th scope="col">What happened</th>
                </tr>
              </thead>
              <tbody>
                {data.data.map((entry) => (
                  <tr key={entry.id}>
                    <td className="nowrap">{formatDateTime(entry.createdAt)}</td>
                    <td>{entry.actorEmail}<br /><span className="muted">{ROLE_LABELS[entry.actorRole] || entry.actorRole}</span></td>
                    <td>
                      <strong>{ACTION_LABELS[entry.action] || entry.action}</strong>
                      <br /><span>{describeEntry(entry)}</span>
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
