export default function Stars({ value }) {
  const filled = Math.max(0, Math.min(5, Math.round(value)));
  return (
    <span className="stars" role="img" aria-label={`${value} out of 5 stars`}>
      {'★'.repeat(filled)}
      <span className="stars__off">{'★'.repeat(5 - filled)}</span>
    </span>
  );
}
