import Stars from './Stars';

export default function RatingSummary({ rating }) {
  if (!rating || rating.count === 0) return <span className="muted">No reviews yet</span>;
  return (
    <span className="rating">
      <Stars value={rating.average} />
      <span className="muted">{rating.average} ({rating.count})</span>
    </span>
  );
}
