export const UPDATED = '15 December 2026';

export default function InfoPage({ title, children }) {
  return (
    <article className="prose">
      <h1 className="page-title">{title}</h1>
      <p className="muted">Last updated {UPDATED}</p>
      {children}
    </article>
  );
}
