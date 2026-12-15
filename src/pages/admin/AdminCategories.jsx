import { useState } from 'react';
import { api, errorMessage } from '../../lib/api';
import { useFetch } from '../../lib/useFetch';
import { ErrorState, Loading } from '../../components/StateMessage';

export default function AdminCategories() {
  const { data, error, reload } = useFetch('/categories');
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [message, setMessage] = useState('');
  const [problem, setProblem] = useState('');

  async function run(action, done) {
    setProblem('');
    setMessage('');
    try {
      await action();
      if (done) setMessage(done);
      reload();
      return true;
    } catch (err) {
      setProblem(errorMessage(err));
      return false;
    }
  }

  async function add(e) {
    e.preventDefault();
    const ok = await run(() => api('/categories', { method: 'POST', body: { name: newName.trim() } }), 'Category added.');
    if (ok) setNewName('');
  }

  async function rename(e) {
    e.preventDefault();
    const ok = await run(() => api(`/categories/${editingId}`, { method: 'PUT', body: { name: editName.trim() } }), 'Category renamed.');
    if (ok) setEditingId(null);
  }

  function remove(category) {
    if (!window.confirm(`Delete “${category.name}”? Its products stay in the store without a category.`)) return;
    run(() => api(`/categories/${category.id}`, { method: 'DELETE' }), 'Category deleted.');
  }

  return (
    <section aria-labelledby="cat-title">
      <h2 id="cat-title" className="section-title section-title--flush">Categories</h2>

      <form className="inline-form" onSubmit={add}>
        <label className="visually-hidden" htmlFor="new-category">New category name</label>
        <input id="new-category" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="New category name" required minLength="2" maxLength="60" />
        <button type="submit" className="btn">Add category</button>
      </form>

      {message && <p className="notice notice--ok" role="status">{message}</p>}
      {problem && <p className="notice notice--error" role="alert">{problem}</p>}
      {error && <ErrorState error={error} onRetry={reload} />}
      {!data && !error && <Loading />}
      {data && data.data.length === 0 && <p className="muted">No categories yet.</p>}

      {data && data.data.length > 0 && (
        <ul className="row-list">
          {data.data.map((c) => (
            <li key={c.id} className="row-list__item">
              {editingId === c.id ? (
                <form className="inline-form" onSubmit={rename}>
                  <label className="visually-hidden" htmlFor={`edit-${c.id}`}>Category name</label>
                  <input id={`edit-${c.id}`} value={editName} onChange={(e) => setEditName(e.target.value)} required minLength="2" maxLength="60" autoFocus />
                  <button type="submit" className="btn">Save</button>
                  <button type="button" className="btn btn--ghost" onClick={() => setEditingId(null)}>Cancel</button>
                </form>
              ) : (
                <>
                  <span>{c.name}</span>
                  <span className="row-list__actions">
                    <button type="button" className="link-button" onClick={() => { setEditingId(c.id); setEditName(c.name); }}>Rename</button>
                    <button type="button" className="link-button link-button--danger" onClick={() => remove(c)}>Delete</button>
                  </span>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
